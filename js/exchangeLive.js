import {collectionView,readConversation} from './exchangeHistory.js';
import {storyArchive} from './story.js';
import {birthdayArchive,readBirthday} from './birthday.js';
import {albumSlots} from './album.js';
export function exchangeSnapshot(s,data){return {people:Object.entries(s.exchange.trust.values).map(([id,n])=>({id,trust:n/100,...collectionView(data.conversations,s.exchange.collection,id)})),main:storyArchive(s,data.events),birthday:birthdayArchive(s,data.events),dress:albumSlots(data.events,s.album)}}
export function exchangeLive(game,data){
 return {view(){return exchangeSnapshot(game.view().state,data)},
 read(id){return game.readArchive(s=>({...s,exchange:{...s.exchange,collection:readConversation(data.conversations,s.exchange.collection,id)}}))},
 readBirthday(id){return game.readArchive(s=>readBirthday(s,id))},
 readDress(id){return game.readArchive(s=>{const a=s.album[id],key=a?.conversationKey;if(!key||!s.eventHistory[key]?.completed)throw Error('Album locked');return {...s,eventHistory:{...s.eventHistory,[key]:{...s.eventHistory[key],read:true}}}})} };
}
