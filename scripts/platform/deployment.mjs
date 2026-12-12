// Repository identity and deployment policy. Build tooling only.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function createDeployment(config){
 assert.equal(config?.schemaVersion,1,'Unknown platform configuration schema');
 assert.ok(typeof config.name==='string'&&config.name.trim(),'Missing platform name');
 for(const key of ['owner','repository','legacyRepository'])
  assert.ok(typeof config[key]==='string'&&slug.test(config[key]),'Invalid platform '+key);
 assert.notEqual(config.repository,config.legacyRepository,'Legacy repository must be distinct');
 const repositoryFullName=config.owner+'/'+config.repository;
 const legacyRepositoryFullName=config.owner+'/'+config.legacyRepository;
 const origin='https://'+config.owner+'.github.io';
 const basePath='/'+config.repository+'/';
 const legacyBasePath='/'+config.legacyRepository+'/';
 assert.ok([basePath,legacyBasePath].includes(config.previewBasePath),'Invalid preview base path');
 return Object.freeze({
  name:config.name,owner:config.owner,repository:config.repository,
  repositoryFullName,legacyRepositoryFullName,
  repositoryUrl:'https://github.com/'+repositoryFullName,
  origin,basePath,legacyBasePath,previewBasePath:config.previewBasePath,
  documentationBasePath:basePath+'docs/',
  previewDocumentationBasePath:config.previewBasePath+'docs/',
  publicUrl:origin+basePath,previewUrl:origin+config.previewBasePath,
 });
}
export const deployment=createDeployment(JSON.parse(readFileSync(new URL('../../config/platform.json',import.meta.url),'utf8')));
export function isWorkflowEvidence(value,target=deployment){
 if(typeof value!=='string')return false;
 return [target.repositoryFullName,target.legacyRepositoryFullName].some(repo=>{
  const prefix='https://github.com/'+repo+'/actions/runs/';
  return value.startsWith(prefix)&&/^[1-9]\d*$/.test(value.slice(prefix.length))&&!/\s/.test(value.slice(prefix.length));
 });
}
export function assertPublicationTarget(repository,target=deployment){
 assert.equal(repository,target.repositoryFullName,'Publication requires the current platform repository');
 assert.equal(target.previewBasePath,target.basePath,'Publication blocked until the preview base path is migrated');
}
