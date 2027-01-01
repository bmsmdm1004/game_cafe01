// Recovery actions share the existing autosave session; exporting never commits.
export function saveFailure(session,transfer){
 let retrying=false;
 function requireFailure(){if(retrying||session.status()!=='failed')throw Error('No failed save available');}
 return {
 status(){return {status:session.status(),canRetry:!retrying&&session.status()==='failed',canExport:!retrying&&session.status()==='failed'}},
 export(date){requireFailure();return transfer.export(session.pending(),date)},
 async retry(){requireFailure();retrying=true;try{return await session.retry()}finally{retrying=false}}
 };
}
