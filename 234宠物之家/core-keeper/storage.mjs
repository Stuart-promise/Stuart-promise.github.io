// Core Keeper reuses several compute passes with different destination
// formats. WebGPU requires an exact declaration for each pipeline.
export function installCkStorage() {
  const api = globalThis.GPUDevice?.prototype
  if (!api || api.createComputePipeline.ckStorage) return
  const groups = new WeakMap(), layouts = new WeakMap(), sources = new WeakMap()
  const depthWrites = new WeakMap(), expected = new WeakMap()
  const extraOffsets = new WeakMap(), uniformBuffers = new WeakMap()
  const nearestSlots = new WeakMap(), filters = new WeakMap()
  const formats = new WeakMap(), groupDefs = new WeakMap(), changes = new WeakMap()
  const passes = new WeakMap(), pipelines = new WeakMap(), layoutDefs = new WeakMap()
  const cubes = new WeakMap()
  const depths = new WeakMap(), depthViews = new WeakMap()
  const depthPasses = new WeakMap(), depthGroups = new WeakMap()
  const createTexture = api.createTexture
  api.createTexture = function (descriptor) {
    const both=GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT
    const depth=descriptor.format==='depth32float' && (descriptor.sampleCount ?? 1)===1 &&
      (descriptor.usage & both)===both
    if (depth) descriptor={...descriptor,usage:descriptor.usage | GPUTextureUsage.COPY_SRC}
    const texture = createTexture.call(this, descriptor)
    if (depth && texture.depthOrArrayLayers===1) depths.set(texture,{device:this,texture})
    if (texture.width===1 && texture.height===1 && texture.depthOrArrayLayers===1) {
      cubes.set(texture,{device:this})
    }
    return texture
  }
  const view = GPUTexture.prototype.createView
  GPUTexture.prototype.createView = function (d) {
    // A missing cubemap is represented by Unity's single black pixel.
    // WebGPU needs a complete six-face array even for that fallback.
    if (d?.dimension === 'cube-array' || d?.dimension === 'cube') {
      const fallback = cubes.get(this)
      if (fallback) {
        fallback.texture ??= fallback.device.createTexture({
          size:[1,1,6], format:this.format, usage:GPUTextureUsage.TEXTURE_BINDING
        })
        return view.call(fallback.texture,{dimension:d.dimension,arrayLayerCount:6})
      }
    }
    const t = view.call(this,d)
    if (depths.has(this)) depthViews.set(t,{record:depths.get(this),d})
    if (this.usage & GPUTextureUsage.STORAGE_BINDING) formats.set(t,d?.format ?? this.format)
    return t
  }
  // The desktop renderer sometimes samples its writable depth attachment.
  // Preserve the pixels from the previous pass in a separate read-only view.
  function snapshot(record) {
    const {texture,device}=record
    record.size ??= [texture.width,texture.height,1]
    record.copy ??= device.createTexture({size:record.size, format:texture.format,
      usage:GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING})
  }
  const begin = GPUCommandEncoder.prototype.beginRenderPass
  GPUCommandEncoder.prototype.beginRenderPass = function(d) {
    const a=d.depthStencilAttachment
    const record=a && !a.depthReadOnly && depthViews.get(a.view)?.record
    if (record && record.copy) this.copyTextureToTexture(
      {texture:record.texture}, {texture:record.copy}, record.size)
    const pass=begin.call(this,d)
    if (record) depthPasses.set(pass,record)
    return pass
  }
  const create = api.createShaderModule
  function remember(method, extract, cache) {
    const original = api[method]
    api[method] = function (descriptor) {
      const object = original.call(this, descriptor)
      const value = extract(descriptor, object)
      if (value) cache.set(object, value)
      return object
    }
  }
  remember('createBindGroupLayout', (d, g) => {
    const map = new Map()
    for (const e of d.entries) if (e.storageTexture) map.set(e.binding, e.storageTexture.format)
    if (d.entries.some(e => e.buffer?.type === 'uniform')) expected.set(g, d.entries)
    const slots = d.entries.filter(e=>e.sampler?.type==='non-filtering').map(e=>e.binding)
    if (slots.length) nearestSlots.set(g,new Set(slots))
    if (map.size) groupDefs.set(g,{d, map, variants:new Map()})
    return map.size ? map : null
  }, groups)
  const createLayout = api.createBindGroupLayout
  api.createBindGroupLayout = function(d) {
    // ShadowUtilities reads an unfilterable float distance field. Unity
    // sometimes requests a linear sampler for that single-sampler pass.
    if (d.entries.some(e=>e.texture?.sampleType==='unfilterable-float') &&
        d.entries.filter(e=>e.sampler).length===1) {
      const entries=d.entries.map(e=>e.sampler && (!e.sampler.type || e.sampler.type==='filtering') ?
        {...e,sampler:{type:'non-filtering'}} : e)
      d={...d,entries}
    }
    return createLayout.call(this,d)
  }
  remember('createSampler', d => d && (d.magFilter==='linear' || d.minFilter==='linear' ||
    d.mipmapFilter==='linear') ? {d} : null, filters)
  remember('createPipelineLayout', (d,l) => {
    const groupMaps = Array.from(d.bindGroupLayouts, g => groups.get(g))
    if (groupMaps.some(Boolean)) layoutDefs.set(l,d)
    return groupMaps.some(Boolean) ? groupMaps : null
  }, layouts)
  remember('createShaderModule', (d, object) => {
    if (d.code.includes('@builtin(frag_depth)')) depthWrites.set(object, {code:d.code})
    return d.code.includes('texture_storage_') && d.code.includes('@compute')
      ? {code:d.code, variants:new Map()} : null
  }, sources)
  const createShader=api.createShaderModule
  api.createShaderModule=function(d) {
    // StandardCK multiplies sprite emission by min(5 * volume, 1), even
    // with volumetric lighting disabled. Give it the neutral emissive value.
    if (d.code.includes('@fragment') && d.code.includes('texture_3d<f32>') &&
        (d.label?.startsWith('SpriteObject/') || !d.label && d.code.includes('vec3<f32>(5.0f,5.0f,5.0f)'))) {
      let code=d.code
      for (const [,name] of code.matchAll(/var (\w+):texture_3d<f32>;/g)) {
        const sample=new RegExp('textureSampleLevel\\('+name+',[^;]*?\\)(?=;)','g')
        code=code.replace(sample, expr=>'max('+expr+',vec4<f32>(0.2f,0.2f,0.2f,0.0f))')
      }
      if (code!==d.code) d={...d,code}
    }
    return createShader.call(this,d)
  }
  // A deferred pass can be executed with or without a depth attachment.
  // Keep the normal shader except when its depth output has no destination.
  for (const name of ['createRenderPipeline', 'createRenderPipelineAsync']) {
    const original = api[name]
    api[name] = function (d) {
      const record = !d.depthStencil && d.fragment && depthWrites.get(d.fragment.module)
      if (record) {
        if (!record.noDepth) {
          let removed = -1, empty = false
          let code = record.code.replace(/struct main_out\s*\{([^}]+)\}/, (original, fields) => {
            const attrs = fields.split(',').filter(v=>v.trim())
            removed = attrs.findIndex(field=>field.includes('@builtin(frag_depth)'))
            if (removed < 0) return original
            attrs.splice(removed,1)
            empty = !attrs.length
            return empty ? '' : 'struct main_out{' + attrs.join(',') + '}'
          })
          if (empty) code = code.replace(/->\s*main_out/, '')
          if (removed >= 0) code = code.replace(/return main_out\(([^()]*)\);/, (_, values) => {
            const attrs = values.split(',')
            attrs.splice(removed,1)
            return empty ? 'return;' : 'return main_out(' + attrs.join(',') + ');'
          })
          record.noDepth = create.call(this, {code, label:d.fragment.module.label})
        }
        d = {...d, fragment: {...d.fragment, module:record.noDepth}}
      }
      return original.call(this,d)
    }
  }
  // Some stripped shader variants omit a constant buffer from the draw but
  // Unity still includes it in the pipeline layout. Supply an empty buffer.
  const createGroup = api.createBindGroup
  function makeGroup(device,d) {
    const g=createGroup.call(device,d)
    if (d.entries.some(e=>depthViews.has(e.resource))) depthGroups.set(g,{d,clones:new WeakMap()})
    return g
  }
  api.createBindGroup = function (d) {
    const nearest = nearestSlots.get(d.layout)
    if (nearest) {
      for (const e of d.entries) {
        if (!nearest.has(e.binding)) continue
        const src = filters.get(e.resource)
        if (!src) continue
        src.nearest ??= this.createSampler({...src.d, magFilter:'nearest',
          minFilter:'nearest',mipmapFilter:'nearest',maxAnisotropy:1})
        e.resource = src.nearest
      }
    }
    // The Unity cache can reuse a compute layout between an RGBA8 mask and
    // an RGBA16F light pass. Use the bound view's format for the latter.
    const spec = groupDefs.get(d.layout)
    if (spec) {
      const swaps = new Map()
      for (const e of d.entries) {
        const declared=spec.map.get(e.binding), actual=formats.get(e.resource)
        if (declared && actual && declared!==actual) swaps.set(e.binding,actual)
      }
      if (swaps.size) {
        const key = JSON.stringify([...swaps])
        let layout = spec.variants.get(key)
        if (!layout) {
          const entries=spec.d.entries.map(e=>swaps.has(e.binding) ?
            {...e,storageTexture:{...e.storageTexture,format:swaps.get(e.binding)}} : e)
          spec.variants.set(key,layout=this.createBindGroupLayout({...spec.d,entries}))
        }
        const group=this.createBindGroup({...d,layout})
        changes.set(group,{layout,key})
        return group
      }
    }
    const list = expected.get(d.layout)
    if (!list || list.length <= d.entries.length) return makeGroup(this,d)
    const present = new Set(d.entries.map(e=>e.binding))
    const missing = list.filter(e => !present.has(e.binding) && e.buffer?.type === 'uniform')
    if (!missing.length) return makeGroup(this,d)
    let buffer = uniformBuffers.get(this)
    if (!buffer) {
      buffer = this.createBuffer({size:65536, usage:GPUBufferUsage.UNIFORM})
      uniformBuffers.set(this,buffer)
    }
    const group = makeGroup(this, {...d,entries:d.entries.concat(
      missing.map(({binding})=>({binding,resource:{buffer}})))})
    const dynamic = list.filter(e=>e.buffer?.hasDynamicOffset).sort((a,b)=>a.binding-b.binding)
      .map(e=>present.has(e.binding))
    if (dynamic.includes(false)) extraOffsets.set(group,dynamic)
    return group
  }
  for (const type of [GPURenderPassEncoder, GPURenderBundleEncoder, GPUComputePassEncoder]) {
    const set = type.prototype.setBindGroup
    type.prototype.setBindGroup = function (index,group,offsets,start,length) {
      if (type===GPUComputePassEncoder) {
        let state=passes.get(this)
        if (!state) passes.set(this,state={groups:[]})
        state.groups[index]=changes.get(group)
      }
      const slots = extraOffsets.get(group)
      const attachment=depthPasses.get(this), data=attachment && depthGroups.get(group)
      if (data) {
        if (!data.clones.has(attachment)) {
          let changed=false
          const entries=data.d.entries.map(e=>{
            const info=depthViews.get(e.resource)
            if (info?.record!==attachment) return e
            snapshot(attachment)
            changed=true
            return {...e,resource:info.clone ??= attachment.copy.createView(info.d)}
          })
          data.clones.set(attachment,changed?createGroup.call(attachment.device,{...data.d,entries}):null)
        }
        const replacement=data.clones.get(attachment)
        if (replacement) arguments[1]=group=replacement
      }
      if (!slots || slots.length === (length ?? offsets?.length)) return set.apply(this,arguments)
      let cursor=start || 0
      return set.call(this,index,group,slots.map(bound=>bound ? offsets[cursor++] : 0))
    }
  }
  const binding = /(@group\((\d+)\)\s*@binding\((\d+)\)\s*var\s+\w+\s*:\s*texture_storage_\w+\s*<\s*)(\w+)/g
  for (const name of ['createComputePipeline', 'createComputePipelineAsync']) {
    const original = api[name]
    api[name] = function (descriptor) {
      const initial=descriptor, def=layoutDefs.get(initial.layout)
      const record = sources.get(descriptor.compute.module), byGroup = layouts.get(descriptor.layout)
      if (record && byGroup) {
        const code = record.code.replace(binding, (match, prefix, group, slot, expected) => {
          const format = byGroup[group]?.get(+slot)
          return format && format !== expected ? prefix + format : match
        })
        if (code !== record.code) {
          let module = record.variants.get(code)
          if (!module) {
            module = create.call(this, {code, label:descriptor.compute.module.label})
            record.variants.set(code, module)
          }
          descriptor = {...descriptor, compute:{...descriptor.compute, module}}
        }
      }
      const result=original.call(this, descriptor)
      if (!def) return result
      const keep=pipeline=>{
        pipelines.set(pipeline,{device:this,initial,def,variants:new Map()})
        return pipeline
      }
      return name.endsWith('Async') ? result.then(keep) : keep(result)
    }
  }
  const passApi = GPUComputePassEncoder.prototype, setPipeline=passApi.setPipeline
  passApi.setPipeline=function(pipeline) {
    let state=passes.get(this)
    if (!state) passes.set(this,state={groups:[]})
    state.base=state.active=pipeline
    return setPipeline.call(this,pipeline)
  }
  for (const method of ['dispatchWorkgroups','dispatchWorkgroupsIndirect']) {
    const original=passApi[method]
    passApi[method]=function() {
      const state=passes.get(this), info=pipelines.get(state?.base)
      if (info) {
        let selected=state.base
        if (state.groups.some(Boolean)) {
          const key=state.groups.map(e=>e?.key ?? '').join('|')
          selected=info.variants.get(key)
          if (!selected) {
            const bindGroupLayouts=Array.from(info.def.bindGroupLayouts,(g,i)=>state.groups[i]?.layout ?? g)
            const layout=info.device.createPipelineLayout({...info.def,bindGroupLayouts})
            selected=info.device.createComputePipeline({...info.initial,layout})
            info.variants.set(key,selected)
          }
        }
        if (state.active!==selected) setPipeline.call(this,state.active=selected)
      }
      return original.apply(this,arguments)
    }
  }
  api.createComputePipeline.ckStorage = true
}
