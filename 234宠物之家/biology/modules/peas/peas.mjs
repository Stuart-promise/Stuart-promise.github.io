const options = '<option value="YY">YY 黄粒</option><option value="Yy" selected>Yy 黄粒</option><option value="yy">yy 绿粒</option>';
const genotype = (a,b) => a===b ? a+b : 'Yy';
const percentage = value => Number((value*100).toFixed(1))+'%';

class PeaCross extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return;
    const compact=this.hasAttribute('compact');
    this.innerHTML=`<div class="cross-box">
      <div class="parents"><label>亲本一 <select data-parent="a">${options}</select></label><span aria-hidden="true">×</span><label>亲本二 <select data-parent="b">${options}</select></label></div>
      <table aria-label="豌豆遗传方格，每格概率为四分之一">${compact?'':'<caption>左侧和上方分别列出两株亲本的配子，每格占 ¼。</caption>'}<thead></thead><tbody></tbody></table>
      <div class="prediction" data-prediction aria-live="polite"></div>
      ${compact?'':`<section class="sampling"><h2>模拟后代</h2>
        <div class="sample-controls"><label>每批粒数 <select data-size><option>16</option><option selected>64</option><option>256</option></select></label>
        <button type="button" data-draw>模拟一批</button><button type="button" data-reset disabled>清空统计</button></div>
        <p class="counts" data-counts role="status"></p></section>`}
    </div>`;
    const find = selector => this.querySelector(selector);
    const a = find('[data-parent="a"]'), b = find('[data-parent="b"]');
    let yellow=0, green=0;
    function counts() {
      const total=yellow+green;
      find('[data-reset]').disabled=!total;
      find('[data-counts]').textContent=total
        ? `累计 ${total} 粒：黄粒 ${yellow}（${percentage(yellow/total)}），绿粒 ${green}（${percentage(green/total)}）。`
        : '选择每批粒数，比较实际抽到的比例和理论概率。更换亲本会重新统计。';
    }
    function clear() { yellow=green=0; if (!compact) counts(); }
    function render() {
      const [x,y]=a.value, [m,n]=b.value;
      find('thead').innerHTML=`<tr><th></th><th scope="col">${m}</th><th scope="col">${n}</th></tr>`;
      let dominant=0;
      find('tbody').innerHTML=[x,y].map(left=>{
        const cells=[m,n].map(right=>{
          const child=genotype(left,right), isGreen=child==='yy';
          if (!isGreen) dominant++;
          return `<td><span aria-hidden="true" class="seed${isGreen?' green':''}"></span>${child} <small>${isGreen?'绿':'黄'}</small></td>`;
        }).join('');
        return `<tr><th scope="row">${left}</th>${cells}</tr>`;
      }).join('');
      find('[data-prediction]').innerHTML=`<strong>理论概率</strong><span>黄粒 ${percentage(dominant/4)}</span><span>绿粒 ${percentage(1-dominant/4)}</span>`;
      clear();
    }
    a.addEventListener('change',render); b.addEventListener('change',render);
    if (!compact) {
      find('[data-draw]').addEventListener('click',()=>{
        const size=Number(find('[data-size]').value);
        for (let i=0;i<size;i++) {
          const child=genotype(a.value[Math.floor(Math.random()*2)],b.value[Math.floor(Math.random()*2)]);
          if (child==='yy') green++; else yellow++;
        }
        counts();
      });
      find('[data-reset]').addEventListener('click',clear);
    }
    render();
  }
}
customElements.define('pea-cross',PeaCross);
