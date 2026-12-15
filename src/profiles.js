'use strict';

// A profile stores resolved identity traits only. Never carry reference text,
// a random selector, a scene, a seed, a prompt or a bookmark into a profile.
function characterProfiles(identities) {
  const limit = 24;
  function make(name, person) {
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 40) {
      throw new Error('Use a name between 1 and 40 characters.');
    }
    const traits = {};
    for (const [key, values] of Object.entries(identities)) {
      const value = person?.[key];
      if (value === 'Random' || !values.includes(value)) {
        throw new Error('Generate a valid character before saving.');
      }
      traits[key] = value;
    }
    return {name:name.trim(), traits};
  }
  function add(list, name, person) {
    const profile = make(name, person);
    if (list.some(item => item.name.toLowerCase() === profile.name.toLowerCase())) {
      throw new Error('Choose a different profile name.');
    }
    if (list.length >= limit) throw new Error('Remove a profile before adding another.');
    return [...list, profile];
  }
  function restore(rows) {
    let list = [];
    if (Array.isArray(rows)) for (const item of rows.slice(0, limit)) {
      try { list = add(list, item?.name, item?.traits); }
      catch { /* Ignore a bad entry without losing other profiles. */ }
    }
    return list;
  }
  return {add, restore};
}

if (typeof module !== 'undefined') module.exports = characterProfiles;
