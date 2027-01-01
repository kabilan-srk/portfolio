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
    },
    {
      name: "GCE Rescue: permission check fix",
      category: "Open source · GoogleCloudPlatform",
      description: "Fix merged into gce-rescue, a tool that repairs VMs that will not boot. It could stop a VM and detach its boot disk, then fail to attach it for lack of an IAM permission. The fix checks that permission before the VM is stopped, with tests.",
      technologies: ["Python", "GCP", "IAM", "pytest"],
      statusSource: { repo: "GoogleCloudPlatform/gce-rescue", issue: 335 },
      badge: "Merged",
      liveLabel: "Pull request",
      liveUrl: "https://github.com/GoogleCloudPlatform/gce-rescue/pull/335",
      githubUrl: "https://github.com/GoogleCloudPlatform/gce-rescue/pull/335/files"
    },
    {
      name: "GCE Rescue: root partition fix",
      category: "Open source · GoogleCloudPlatform",
      description: "Second fix merged into gce-rescue. Its Linux rescue script mounted the first partition, so a disk with /boot first got /boot mounted and still reported success. The script now picks the partition that has /etc and /usr, and fails when none does, with tests.",
      technologies: ["Bash", "Linux", "Python", "pytest"],
      statusSource: { repo: "GoogleCloudPlatform/gce-rescue", issue: 367 },
      badge: "Merged",
      liveLabel: "Pull request",
      liveUrl: "https://github.com/GoogleCloudPlatform/gce-rescue/pull/367",
      githubUrl: "https://github.com/GoogleCloudPlatform/gce-rescue/pull/367/files"
    }
  ],
  skills: {
    tiers: [
      { id: "daily", label: "Daily", items: ["GCP", "Cloud Logging", "Cloud Monitoring", "IAM"] },
      { id: "work", label: "Used at work", items: ["Jenkins", "Rundeck", "Atlantis", "Helm", "Kubernetes", "Snowflake", "MongoDB Atlas", "Make"] },
      { id: "learning", label: "Learning", items: ["Terraform", "Docker", "Python", "Bash", "JavaScript", "GitHub Actions"] }
    ]
  }
};
