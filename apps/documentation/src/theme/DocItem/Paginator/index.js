// Registry lessons already render LessonNavigation. Never show a second,
// sidebar-ordered paginator there; retain the Docusaurus default elsewhere.
import React from 'react';
import Paginator from '@theme-original/DocItem/Paginator';
import {useLocation} from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {academy,lessonUrl} from '../../../curriculum/catalog';

const lessonPaths=new Set(Array.from(academy.levels.values()).flatMap(level=>level.availableLessons.map(lesson=>lessonUrl(lesson.id))));

export default function PaginatorWrapper(props){
  const {pathname}=useLocation();
  const {siteConfig:{baseUrl}}=useDocusaurusContext();
  const relative=pathname.startsWith(baseUrl)?'/'+pathname.slice(baseUrl.length):pathname;
  const route=relative.replace(/\/?$/,'/');
  if(lessonPaths.has(route))return null;
  return React.createElement(Paginator,props);
}
