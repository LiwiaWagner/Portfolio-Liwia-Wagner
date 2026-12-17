import React, { useEffect } from "react";
import "./about.css";

const About = () => {
  useEffect(() => {
    document.body.style = "--background-color: var(--background-color-about)";
    return () => window.scrollTo(0, 0);
  }, []);

  return (
    <main className="about-main-container">
      <article className="article-main">
        <h1 className="article-main-title">
          <p>Hello there!</p>
          <p> I’m Liwia</p>
        </h1>

        <p className="article-main-p-1">
          I connect business priorities with data and AI. Over 13+ years in
          international companies (Mettler Toledo, Credit Suisse, Bain & Company
          and EcoVadis), I've worked on both sides: in commercial roles,
          managing a product portfolio and building business cases, and in data
          roles, owning and rolling out data products used across regions.
        </p>

        <p className="article-main-p-2">
          At EcoVadis I own the data behind an AI customer-support assistant and
          the global revenue reporting for Finance. I also shaped and built an
          AI agent proof of concept for the Debt Collection team at an internal
          AI hackathon. The part I enjoy most is before and after the build:
          finding the problem worth solving, agreeing it with the people who own
          it, and making sure the solution actually gets used.
        </p>
      </article>

      <article className="article-main-bottom">
        <p>
          It started in my first job, preparing reports for business reviews,
          where I saw how much better decisions get when the data makes sense.
          Born and raised in Żyrardów, I moved to Denmark at 25 to study
          business, lived in the United States and South Africa, and came back
          to Warsaw, because there's no place like home.
        </p>
      </article>
      <div className="img-container"></div>
      <article className="article-skills">
        <h6 className="article-sub-title">SKILLS</h6>
        <p>
          AI Use-Case Discovery & Prioritisation + Business Cases + Data & AI
          Product Ownership + Senior Stakeholder Management + Data Governance &
          Metric Definitions + AI Adoption & Enablement + User & Data Experience
          (DX) Research + Data Modelling + Dashboard Design
        </p>
      </article>
      <article className="article-tools">
        <h6 className="article-sub-title">TOOLS & LANGUAGES</h6>
        <p>
          SQL + Python + Databricks + Alteryx + JavaScript + HTML/CSS +
          Next.js + React.js + d3.js + Recharts + Tableau + Figma + Claude
          Code + Jira
        </p>
      </article>
      <article className="article-social">
        <h6 className="article-sub-title">SOCIAL MEDIA</h6>
        <p>
          <a
            href="https://github.com/LiwiaWagner"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <a
            href="https://public.tableau.com/app/profile/liwia2886"
            target="_blank"
            rel="noopener noreferrer"
          >
            Tableau Public
          </a>
          <a
            href="https://observablehq.com/@liwiawagner?tab=profile"
            target="_blank"
            rel="noopener noreferrer"
          >
            Observable
          </a>
          <a
            href="https://www.linkedin.com/in/liwia-wagner-01615020/"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
        </p>
      </article>
    </main>
  );
};

export default About;
