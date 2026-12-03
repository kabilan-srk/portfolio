// src/data/portfolioData.js
import profile from '../assets/KabilanSRK_cropped.jpeg'

export const portfolioData = {
  personal: {
    name: "KABILAN SRK",
    title: "Associate Site Reliability Engineer",
    intro: "Building reliability, one service at a time.",
    subIntro: "SRE at Kissflow. Learning in public.",
    headshot: profile,
    resumeUrl: "https://drive.google.com/file/d/1mIQhm9bQ_tDJTxdiYVqNqkRoznYPznFp/view?usp=sharing"
  },
  experience: [
    {
      category: "Associate Site Reliability Engineer",
      organization: "Kissflow",
      role: "Full-time",
      duration: "2025 - Present",
      achievements: [
        "Learning production SRE workflows, including incident response and on-call rotations",
        "Exploring GCP infrastructure, Kubernetes cluster operations, and container lifecycle management",
        "Studying monitoring and observability patterns using Cloud Monitoring and Cloud Logging"
      ]
    },
    {
      category: "Head, Project Management",
      organization: "LICET - Pattarai",
      role: "Crew member",
      duration: "2023 - May 2026",
      achievements: [
        "Mentored a team of students and secured second place in the software category",
        "Coordinated cross-functional teams across design, development, and deployment tracks"
      ]
    }
  ],
  projects: [
    {
      name: "Build Sound Plugin",
      category: "Open source · Jenkins plugin",
      description: "Open source Jenkins plugin that plays a sound, and optionally shows a desktop notification, in the browser of the user who started a build when it finishes. Opt-in per user, no admin config. Hosting request open with jenkins-infra.",
      technologies: ["Java", "Jenkins", "GitHub Actions"],
      statusSource: { repo: "jenkins-infra/repository-permissions-updater", issue: 5450 },
      badge: "Hosting requested",
      liveLabel: "Hosting request",
      liveUrl: "https://github.com/jenkins-infra/repository-permissions-updater/issues/5450",
      githubUrl: "https://github.com/kabilan-srk/build-sound-plugin"
    }
  ],
  skills: {
    tiers: [
      { id: "daily", label: "Daily", items: ["GCP", "Cloud Logging", "Cloud Monitoring", "IAM"] },
      { id: "work", label: "Used at work", items: ["Jenkins", "Rundeck", "Atlantis", "Helm", "Kubernetes", "Snowflake", "MongoDB Atlas", "Make"] },
      { id: "learning", label: "Learning", items: ["Terraform", "Docker", "Python", "Bash", "JavaScript", "GitHub Actions"] }
    ]
  },
  learning: {
    current: [
      { topic: "Kubernetes", resource: "Official docs + KodeKloud", status: "in-progress" },
      { topic: "Terraform", resource: "HashiCorp Learn", status: "in-progress" }
    ],
    planned: [
      { topic: "Prometheus + Grafana", resource: "TBD", status: "planned" },
      { topic: "ArgoCD / GitOps", resource: "TBD", status: "planned" },
      { topic: "SLO engineering", resource: "Google SRE book", status: "planned" }
    ],
  }
};
