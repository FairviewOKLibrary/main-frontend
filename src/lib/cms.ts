import {libraryGet} from './library-api';
import type {Entry} from './cms-types';
export function published(kind:Entry['kind']){return libraryGet<Entry[]>('/api/library/content/'+kind);}
