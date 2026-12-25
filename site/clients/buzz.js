/* the man in the black T-shirt: his own face (buzz-head.js, models/buzz.glb), black T-shirt, black cargo trousers and Diemme boots */
import {person} from '../people.js';import {HEAD} from './buzz-head.js';import {outfit} from './buzz-outfit.js';
export async function make(){const p=await person('buzz',{hi:true,...HEAD});outfit(p);return p}
