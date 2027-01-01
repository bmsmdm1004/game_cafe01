// Save schema version is independent of application and IndexedDB versions.
export const SAVE_VERSION=1;
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export function saveCodec(validate,{migrations={}}={}){
 if(typeof validate!=='function')throw Error('Validator required');
 function verifyState(state){if(!object(state)||validate(structuredClone(state))===false)throw Error('Invalid save state')}
 function checked(state){verifyState(state);return structuredClone(state)}
 return {
 verify(input){if(object(input)&&input.format==='Aporia'&&input.version===SAVE_VERSION){verifyState(input.state);return true}this.decode(input);return true},
 encode(state){return {format:'Aporia',version:SAVE_VERSION,state:checked(state)}},
 decode(input){if(!object(input)||input.format!=='Aporia'||!Number.isSafeInteger(input.version)||input.version<0||!object(input.state))throw Error('Invalid save format');let v=input.version,state=input.state;if(v>SAVE_VERSION)throw Error('Future save version');while(v<SAVE_VERSION){if(!Object.hasOwn(migrations,v)||typeof migrations[v]!=='function')throw Error('Unsupported old save version');state=migrations[v](structuredClone(state));if(!object(state))throw Error('Invalid migrated state');v++;}return {state:checked(state),migrated:input.version!==v};}
 };
}
