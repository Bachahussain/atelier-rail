// Use the Network Information API where available; other browsers keep the normal experience.
export function isConstrainedConnection(connection){
 return Boolean(connection?.saveData||['slow-2g','2g','3g'].includes(connection?.effectiveType));
}
export function railFrameInterval(connection,hardwareConcurrency){
 return isConstrainedConnection(connection)||(hardwareConcurrency>0&&hardwareConcurrency<=4)?1000/30:0;
}
