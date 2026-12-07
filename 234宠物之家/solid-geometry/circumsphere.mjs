// All supported non-spherical solids have coaxial top and bottom circumcircles.
// Equating squared distances to those two circles locates the sphere center on z.
export function circumsphereOf(solid) {
  if (solid.sphere) return {...solid.sphere,surfaceIndices:[],contactRings:[]};
  let lower, upper, lowerRadius, upperRadius;
  const contactRings=[];
  if (solid.round) {
    ({lower,upper,radius:lowerRadius}=solid.round);
    upperRadius=solid.kind==='cylinder'?lowerRadius:0;
    contactRings.push({center:[0,0,lower],radius:lowerRadius});
    if (upperRadius>0) contactRings.push({center:[0,0,upper],radius:upperRadius});
  } else {
    const points=solid.vertices;
    const levels=points.map(p=>p[2]);
    lower=Math.min(...levels); upper=Math.max(...levels);
    const radialAt=z=>{
      const [x,y]=points.find(p=>p[2]===z);
      return Math.hypot(x,y);
    };
    lowerRadius=radialAt(lower); upperRadius=radialAt(upper);
  }
  const z=(upper+lower)/2+(upperRadius-lowerRadius)*(upperRadius+lowerRadius)/(2*(upper-lower));
  const radius=Math.hypot(lowerRadius,lower-z);
  const candidates=solid.featureIndices??solid.vertices.map((_,i)=>i);
  const surfaceIndices=candidates.filter(i=>{
    const [x,y,h]=solid.vertices[i];
    return Math.abs(Math.hypot(x,y,h-z)-radius)<=64*Number.EPSILON*Math.max(radius,solid.size);
  });
  return {center:[0,0,z],radius,surfaceIndices,contactRings};
}
