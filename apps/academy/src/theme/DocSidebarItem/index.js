// Extend native sidebar items, retaining Docusaurus link, collapse, keyboard
// and mobile behavior. The project docs sidebar has no academy metadata.
import React from 'react';
import DocSidebarItem from '@theme-original/DocSidebarItem';
import { academy, byId, currentCourseId } from '../../curriculum/catalog';
import { useProgress } from '../../curriculum/useProgress';
import { summarizeProgress, lessonSidebarStatus } from '../../curriculum/sidebarProgress';

function ProgressItem({ meta, originalProps }) {
  const { progress, loaded } = useProgress();
  const { item } = originalProps;
  let label = item.label;
  let className = [item.className, 'academy-sidebar-' + meta.kind].filter(Boolean).join(' ');
  if (meta.kind === 'lesson') {
    const lesson = byId.get(meta.lessonId);
    if (!lesson) throw Error('Unknown sidebar lesson: ' + meta.lessonId);
    if (loaded) {
      const status = lessonSidebarStatus(lesson, progress);
      className += ' academy-sidebar-lesson--' + status.state;
      if (status.label) label += ' · ' + status.label;
    }
  } else {
    const level = academy.levels.get(meta.levelId);
    const lessons = meta.kind === 'level' ? level?.lessons : level?.modules.find(module => module.id === meta.moduleId)?.lessons;
    if (!lessons) throw Error('Unknown sidebar group: ' + meta.levelId + '/' + meta.moduleId);
    if (loaded) {
      const { ready, applied } = summarizeProgress(lessons, progress);
      label += ready ? ' · ' + applied + '/' + ready + ' задач' : ' · На проверке';
      if (ready && applied === ready) className += ' academy-sidebar-complete';
    }
  }
  return React.createElement(DocSidebarItem, { ...originalProps, item: { ...item, label, className } });
}

export default function SidebarItemWrapper(props) {
  const meta = props.item.customProps?.academyProgress;
  // Until PF07 supplies scoped progress, never read another course's milestones.
  return meta?.courseId === currentCourseId
    ? React.createElement(ProgressItem, { meta, originalProps: props })
    : React.createElement(DocSidebarItem, props);
}
