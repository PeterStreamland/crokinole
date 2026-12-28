// What each world asks for: [pattern, goal, shots, twist]. See tools/puzzles.mjs for the patterns.
export const ORDER = ['maple', 'pub', 'custard', 'golf', 'arctic', 'midnight', 'pizza', 'arcade', 'rosewood', 'lava', 'lavvy', 'darts', 'disco', 'gold'];
const S = { twenty: 1 }, K = { clear: 1 }, KS = { clear: 1, stay: 5 }, K15 = { clear: 1, stay: 15 }, B = { twenty: 1, peg: 1 }, BK = { clear: 1, peg: 1 }, H = { clear: 1, twenty: 1 }, PARK = { calm: 1, stay: 15 };
export const PLAN = {
  maple: { slots: [['open', S], ['one', K], ['mine', S], ['one', KS], ['open+gate', S], ['two', K], ['spread3', K, 2], ['front', H], ['mineFoe', H]] },
  pub: { slots: [['open', S], ['one', K], ['open+guard', S], ['two', K], ['open', B], ['mine', S], ['one', K15], ['pairs', K, 2], ['front', H]] },
  custard: { twist: 'custard', slots: [['open', S], ['edge', K], ['guard', PARK], ['mine', S], ['onePrecious', K], ['two', K], ['spread3', K, 2], ['three', K], ['front', H]] },
  golf: { slots: [['open', S], ['open', B], ['one', K], ['mine', S], ['one', BK], ['onePrecious', K], ['two', K], ['spread4', K, 2], ['front', H]] },
  arctic: { twist: 'ice', slots: [['guard', PARK], ['one', K], ['open', S], ['two', K], ['mine', S], ['gate', S], ['one', K15], ['three', K], ['mineFoe', H]] },
  midnight: { twist: 'wind', slots: [['open', S], ['one', K], ['guards', S], ['mine', S], ['clutter', PARK], ['two', K], ['open', B], ['spread3', K, 2], ['front', H]] },
  pizza: { twist: 'grease', slots: [['open', S], ['one', K], ['mine', S], ['onePrecious', K], ['guard', PARK], ['two', KS], ['mines', { twenty: 2 }, 2], ['spread4', K, 2], ['front', H]] },
  arcade: { twist: 'funnel', slots: [['open', { twenty: 1, laps: 1 }], ['wall', S], ['one', K], ['open', { twenty: 1, laps: 3 }], ['mine', { twenty: 2 }], ['one', { clear: 1, twenty: 1, laps: 1 }], ['rim', { twenty: 1, laps: 1 }], ['two', { clear: 1, twenty: 1 }], ['open', { twenty: 1, laps: 6 }]] },
  rosewood: { twist: 'gents', slots: [['one', K], ['guards', S], ['mine', S], ['one', K15], ['two', K], ['onePrecious', K], ['spread3', K, 2], ['front', H], ['mineFoe', H]] },
  lava: { twist: 'bombs', slots: [['two', K], ['three', K], ['guards', S], ['two', KS], ['spread3', K, 2], ['four+guard', KS], ['two', H, 2], ['spread4', K, 2], ['five', K]] },
  lavvy: { twist: 'flush', slots: [['open', S], ['one', K], ['guards', S], ['mine', S], ['two', K], ['open', B], ['one', KS], ['spread3', K, 2], ['front', H]] },
  darts: { slots: [['open', S], ['one', K], ['open', B], ['mine', S], ['onePrecious', K], ['two', K], ['one', K15], ['spread3', K, 2], ['front', H]] },
  disco: { twist: 'bumpers', slots: [['open', S], ['one', K], ['guard', S], ['mine', S], ['two', K], ['one', BK], ['onePrecious', K], ['three', K], ['front', H]] },
  gold: { slots: [['mine', S, 1, 'ice'], ['onePrecious', K, 1, 'wind'], ['one', { clear: 1, twenty: 1 }, 1, 'funnel'], ['two', BK, 1, 'bumpers'], ['mineFoe', H, 1, 'custard'], ['five', K, 1, 'bombs'], ['two', KS, 1, 'gents'], ['rim', { twenty: 1, laps: 1 }, 1, 'funnel'], ['mine', { twenty: 2 }, 1]] },
};
