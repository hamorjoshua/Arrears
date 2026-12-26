export const resources = ["Food","Timber","Power"]
export const buildings: (null | [string, number[], number[]])[] = [
  null,
  ["Farm",[0,3,2],[2,0,0]],
  ["Mill",[2,0,3],[0,2,0]],
  ["Dynamo",[3,2,0],[0,0,2]],
  ["Orchard",[1,5,4],[4,0,0]],
  ["Factory",[4,1,5],[0,4,0]],
  ["Turbine",[5,4,1],[0,0,4]],
]
