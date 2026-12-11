// Role cheat sheets inside the clubhouse. One row per sheet. The Worker only serves a sheet's
// page to a signed-in account whose role may see it, and the Clubhouse menu lists only those sheets.
// The Webmaster can open every sheet; each other office sees only its own.
// To add the Secretary, Treasurer or President sheet: add the page (cheat-sheet-<key>.html), list it
// here with its roles, add the file to PUBLIC_FILES and .assetsignore. Nothing else needs to change.
export const CHEAT_SHEETS=Object.freeze([
 Object.freeze({key:'webmaster',title:'Webmaster cheat sheet',path:'/cheat-sheet-webmaster.html',roles:Object.freeze(['webmaster'])})
]);
export const canSeeSheet=(role,sheet)=>Boolean(sheet)&&(role==='webmaster'||sheet.roles.includes(role));
export const sheetsFor=role=>CHEAT_SHEETS.filter(sheet=>canSeeSheet(role,sheet));
export const sheetAt=path=>CHEAT_SHEETS.find(sheet=>sheet.path===path)||null;
export const sheetMenu=role=>sheetsFor(role).map(({key,title,path})=>({key,title,href:path}));
