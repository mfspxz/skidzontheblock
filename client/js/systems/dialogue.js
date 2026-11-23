// Owns all game dialogue and text lookup.

const LINES = {
  // DIALOGUE: grandma.shout
  'grandma.shout': 'GRANDMA SEES YOU DEALING! Everybody, look!',
  // DIALOGUE: grandma.repeat
  'grandma.repeat': 'I still see you! Put that away!',
  // DIALOGUE: accuser.shout
  'accuser.shout': 'There! That is the one! Get them!',
  // DIALOGUE: police.bust
  'police.bust': 'BUSTED! Cash and street gear confiscated. Weapons stay with you.',
  // DIALOGUE: police.stop
  'police.stop': 'Stop right there!',
  // DIALOGUE: thief.steal
  'thief.steal': 'Got your cash! Catch me if you can!',
  // DIALOGUE: girlfriend.heal
  'girlfriend.heal': 'Stay close. You can breathe again.',
  // DIALOGUE: girlfriend.aggro
  'girlfriend.aggro': 'Hey! Leave them alone and deal with me!',
  // DIALOGUE: boyfriend.drain
  'boyfriend.drain': 'Babe, I need five dollars a second. Worth it, right?',
  // DIALOGUE: boyfriend.loot
  'boyfriend.loot': 'I found something for you. Pick it up!',
  // DIALOGUE: freefood.give
  'freefood.give': 'Hot food, no charge. Take care of yourself.',
  // DIALOGUE: hobo.attack
  'hobo.attack': 'Back off my corner!',
  // DIALOGUE: mrsa.attack
  'mrsa.attack': 'The infection is spreading! Get away!',
  // DIALOGUE: normie.attack
  'normie.attack': 'Not on this block!',
  // DIALOGUE: sevenUp.warning
  'sevenUp.warning': 'SEVEN-UP! THREE SECONDS! They are jumping you!',
  // DIALOGUE: sevenUp.attack
  'sevenUp.attack': 'HERE THEY COME!',
  // DIALOGUE: confrontation.prompt
  'confrontation.prompt': 'You held eye contact. What do you say?',
  // DIALOGUE: confrontation.insult.choice
  'confrontation.insult.choice': '1. Insult them (risk a stabbing)',
  // DIALOGUE: confrontation.goof.choice
  'confrontation.goof.choice': '2. Act like a goof (draw aggro)',
  // DIALOGUE: confrontation.leave.choice
  'confrontation.leave.choice': '3. Break eye contact and leave',
  // DIALOGUE: confrontation.insult
  'confrontation.insult': 'You insulted them. They pulled a knife!',
  // DIALOGUE: confrontation.stab
  'confrontation.stab': 'STABBED! Choose your words more carefully.',
  // DIALOGUE: confrontation.goof
  'confrontation.goof': 'You acted like a goof. The whole block is aggro!',
  // DIALOGUE: confrontation.leave
  'confrontation.leave': 'You looked away and let it go.',
  // DIALOGUE: cps.warning
  'cps.warning': 'CPS SEARCHLIGHT! Stay out of the beam!',
  // DIALOGUE: cps.caught
  'cps.caught': 'CPS caught you in the searchlight. The encounter costs one day.',
  // DIALOGUE: deal.wrongProduct
  'deal.wrongProduct': 'That is not what this buyer wants.',
  // DIALOGUE: deal.notBuyer
  'deal.notBuyer': 'This person is not looking to buy.',
  // DIALOGUE: deal.invalidAmount
  'deal.invalidAmount': 'Choose a positive amount to sell.',
  // DIALOGUE: deal.failed
  'deal.failed': 'The sale could not be completed.',
  // DIALOGUE: deal.clean
  'deal.clean': 'Clean sale. Your reputation with this tribe improved.',
  // DIALOGUE: deal.burn
  'deal.burn': 'You burned this buyer. Their tribe will remember.',
  // DIALOGUE: drop.cash
  'drop.cash': 'Picked up the dropped cash.',
  // DIALOGUE: drop.food
  'drop.food': 'Picked up the dropped food.',
};

function get(key, values = {}) {
  const template = Object.prototype.hasOwnProperty.call(LINES, key) ? LINES[key] : key;
  return template.replace(/\{(\w+)\}/g, (match, name) => (
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match
  ));
}

export const Dialogue = {
  get,
  has(key) {
    return Object.prototype.hasOwnProperty.call(LINES, key);
  },
  keys() {
    return Object.keys(LINES);
  },
};
