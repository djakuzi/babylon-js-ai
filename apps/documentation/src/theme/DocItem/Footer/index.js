// Keep the original Docusaurus edit link and footer; add project-only source details.
import React from 'react';
import Footer from '@theme-original/DocItem/Footer';
import ProjectDocumentInfo from '../../../components/documentation/ProjectDocumentInfo';

export default function FooterWrapper(props) {
  return React.createElement(React.Fragment, null,
    React.createElement(ProjectDocumentInfo),
    React.createElement(Footer, props));
}
