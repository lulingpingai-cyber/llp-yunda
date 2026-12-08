'use strict';

if(typeof window.structuredClone!=='function'){
  window.structuredClone=value=>JSON.parse(JSON.stringify(value));
}
if(typeof Object.hasOwn!=='function'){
  Object.hasOwn=(object,property)=>Object.prototype.hasOwnProperty.call(object,property);
}
if(typeof Array.prototype.at!=='function'){
  Object.defineProperty(Array.prototype,'at',{value:function(index){
    return this[index<0?this.length+index:index];
  },configurable:true,writable:true});
}
