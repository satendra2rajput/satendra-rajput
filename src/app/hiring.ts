import { Experience } from './experience';
import { Toolkit } from './toolkit';
import { Component } from '@angular/core';
import { Icon } from './icon';
import { Work } from './work';
@Component({
  imports: [Icon, Work, Experience, Toolkit],
  template: ` <career-history /><engineering-toolkit />
    <section class="split">
      <div>
        <small>System design</small>
        <h2>Architecture and review</h2>
        <p>
          I separate UI state, field validation and API contracts. For banking flows, I use
          role-based permissions, lazy-loaded routes and shared components across related screens.
        </p>
      </div>
      <div>
        <small>AI-assisted engineering</small>
        <h3>Review before release</h3>
        <p>
          I can use AI to draft edge cases, compare refactoring options and document API behavior. I
          check suggestions against requirements and tests, and keep confidential inputs out of
          unapproved tools.
        </p>
      </div>
    </section>
    <work-showcase />
    <section id="learning" class="split">
      <div>
        <small>Professional development</small>
        <h2>Applied AI engineering<span>.</span></h2>
      </div>
      <div>
        <h3>Current learning focus</h3>
        <p>
          I’m exploring how to connect Spring AI and LangChain4j to language models, retrieve
          documents from vector databases and ground answers in those documents.
        </p>
        <div class="chips">
          <span>RAG</span><span>Spring AI</span><span>LangChain4j</span><span>MCP Server</span
          ><span>OpenAI</span><span>Gemini</span>
        </div>
      </div>
    </section>
    <section id="education">
      <small>Background</small>
      <h2>Education & training<span>.</span></h2>
      <div class="grid two">
        <article class="panel">
          <ico name="graduation-cap" />
          <h3>Bachelor of Computer Applications</h3>
          <p>Avviare Educational Hub, Noida · 2019–2021</p>
        </article>
        <article class="panel">
          <ico name="award" />
          <h3>Professional certifications</h3>
          <p>Master Java · 2025<br />Spring Boot, Spring Security, Docker and microservices</p>
          Web Designing with MySQL
        </article>
      </div>
    </section>`,
})
export class Hiring {}
