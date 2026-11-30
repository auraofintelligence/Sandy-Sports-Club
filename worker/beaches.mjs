// Sandy Sports beaches, grouped to forecast locations (representative points, not surveyed sites).
export const BEACH_LOCATIONS=Object.freeze({
 'point-lookout':Object.freeze({key:'point-lookout',name:'Point Lookout',latitude:-27.433,longitude:153.545}),
 flinders:Object.freeze({key:'flinders',name:'Flinders Beach',latitude:-27.405,longitude:153.488}),
 amity:Object.freeze({key:'amity',name:'Amity Point',latitude:-27.398,longitude:153.438}),
 dunwich:Object.freeze({key:'dunwich',name:'Dunwich',latitude:-27.499,longitude:153.401}),
});
export const BEACHES=Object.freeze([
 ['Cylinder Beach','point-lookout'],['Home Beach','point-lookout'],['Main Beach','point-lookout'],['Frenchmans Beach','point-lookout'],
 ['Flinders Beach','flinders'],['Amity Point','amity'],['Dunwich','dunwich']]);
export const beachKey=name=>(BEACHES.find(([n])=>n===name)||[,'point-lookout'])[1];
