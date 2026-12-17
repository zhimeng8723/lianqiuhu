// Fixed station coordinates, in metres. The apron runs straight along -Z.
// The ramp behind the pilot meets the transfer passage six metres above it.
export const hangarLift={x:0,y:33,z:-144};
export const rampDoor={x:-11,y:6,z:40};
export const hangarOrigin={
  x:hangarLift.x-rampDoor.x,y:hangarLift.y-rampDoor.y,z:hangarLift.z-rampDoor.z
};
export const hall={width:90,height:24,front:-48,rear:46};
export const launchGate={x:8,z:hall.front,width:62,height:19};
export const departurePoint={x:launchGate.x-2,y:7,z:launchGate.z};

export function stationPoint(x,y,z){
  return [x+hangarOrigin.x,y+hangarOrigin.y,z+hangarOrigin.z];
}

// The shorter port pier ends before the outbound turn. Each has an inboard
// light boom, a trussed service deck and a line of vertical ribs.
export const piers=[
  {side:-1,x:-51,y:-8,end:-88},
  {side:1,x:69,y:0,end:-127}
];
