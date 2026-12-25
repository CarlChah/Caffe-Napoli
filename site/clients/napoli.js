/* the man in the Napoli jersey: his head and his clothes are made separately */
import {person} from '../people.js';import {HEAD,head} from './napoli-head.js';import {outfit} from './napoli-outfit.js';
export async function make(){const p=await person('napoli',{hi:true,model:'customer',...HEAD});await head(p);await outfit(p);return p}
