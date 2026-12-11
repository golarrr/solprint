// Only explicitly selected fields enter the image composition.
export function legendExportFields({legend,start,end,asOf,partial,address,includeAddress=false}) {
  return {title:legend?.name ?? 'A map in the making',copy:legend?.copy ?? 'Your wallet didn’t pick a lane. It built a map.',start,end,asOf,coverage:partial?'Partial retrieval':'Provider coverage unknown',address:includeAddress ? address : null};
}
