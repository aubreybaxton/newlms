const courses = [
  {
    id: 1,
    courseName: "MERN Stack Development",
    technologies: ["HTML", "CSS", "JavaScript", "React.js", "Node.js", "Express.js", "MongoDB"],
    status: "active",
    duration: "6 Months",
    image: "https://tse4.mm.bing.net/th/id/OIP.qRJrHmSeni1mLQMJxuFMdQHaEK?r=0&rs=1&pid=ImgDetMain&o=7&rm=3"
  },
  {
    id: 2,
    courseName: "Java Full Stack Development",
    technologies: ["Java", "Spring Boot", "Hibernate", "MySQL", "HTML", "CSS", "JavaScript", "React.js"],
    status: "active",
    duration: "8 Months",
    image: "https://www.instainfotech.in/public/images/courses/1740633625.jpg"
  },
  {
    id: 3,
    courseName: "Python Full Stack Development",
    technologies: ["Python", "Django", "Flask", "HTML", "CSS", "JavaScript", "PostgreSQL"],
    status: "active",
    duration: "6 Months",
    image: "https://cdn3.iconfinder.com/data/icons/logos-and-brands-adobe/512/267_Python-1024.png"
  },
  {
    id: 4,
    courseName: "MEAN Stack Development",
    technologies: ["HTML", "CSS", "JavaScript", "Angular", "Node.js", "Express.js", "MongoDB"],
    status: "upcoming",
    duration: "6 Months",
    image: "https://tse3.mm.bing.net/th/id/OIP.T0CWXed9uC8JQocZHOkN4QHaEb?r=0&rs=1&pid=ImgDetMain&o=7&rm=3"
  },
  {
    id: 5,
    courseName: "Frontend Development",
    technologies: ["HTML", "CSS", "JavaScript", "React.js", "Tailwind CSS", "Bootstrap"],
    status: "active",
    duration: "4 Months",
    image: "https://static.vecteezy.com/system/resources/previews/016/809/051/original/front-end-development-line-gradient-circle-background-icon-vector.jpg"
  },
  {
    id: 6,
    courseName: "Backend Development",
    technologies: ["Node.js", "Express.js", "MongoDB", "MySQL", "REST API", "Authentication"],
    status: "active",
    duration: "4 Months",
    image: "https://img.freepik.com/premium-vector/backend-development-icon-vector-image-can-be-used-computer-programming_120816-164482.jpg"
  },
  {
    id: 7,
    courseName: "Data Science",
    technologies: ["Python", "NumPy", "Pandas", "Matplotlib", "Scikit-learn", "Statistics"],
    status: "active",
    duration: "8 Months",
    image: "/images/data-science.jpg"
  },
  {
    id: 8,
    courseName: "Machine Learning",
    technologies: ["Python", "NumPy", "Pandas", "Scikit-learn", "TensorFlow", "Keras"],
    status: "upcoming",
    duration: "6 Months",
    image: "/images/machine-learning.jpg"
  },
  {
    id: 9,
    courseName: "Artificial Intelligence & Generative AI",
    technologies: ["Python", "Machine Learning", "Deep Learning", "LLMs", "LangChain", "OpenAI API"],
    status: "active",
    duration: "6 Months",
    image: "/images/ai.jpg"
  },
  {
    id: 10,
    courseName: "Java Programming",
    technologies: ["Core Java", "OOP", "Collections", "JDBC", "Multithreading", "SQL"],
    status: "active",
    duration: "3 Months",
    image: "/images/java.jpg"
  },
  {
    id: 11,
    courseName: "C and C++ Programming",
    technologies: ["C", "C++", "Pointers", "OOP", "Data Structures", "Algorithms"],
    status: "active",
    duration: "4 Months",
    image: "/images/c-cpp.jpg"
  },
  {
    id: 12,
    courseName: "DevOps Engineering",
    technologies: ["Linux", "Git", "GitHub", "Docker", "Kubernetes", "Jenkins", "AWS"],
    status: "upcoming",
    duration: "6 Months",
    image: "/images/devops.jpg"
  },
  {
    id: 13,
    courseName: "Cloud Computing with AWS",
    technologies: ["AWS", "EC2", "S3", "IAM", "Lambda", "VPC", "CloudFormation"],
    status: "active",
    duration: "4 Months",
    image: "/images/aws.jpg"
  },
  {
    id: 14,
    courseName: "Cyber Security",
    technologies: ["Networking", "Linux", "Ethical Hacking", "Penetration Testing", "Kali Linux"],
    status: "upcoming",
    duration: "6 Months",
    image: "/images/cyber-security.jpg"
  },
  {
    id: 15,
    courseName: "Android App Development",
    technologies: ["Kotlin", "Java", "Android Studio", "XML", "Firebase"],
    status: "active",
    duration: "5 Months",
    image: "/images/android.jpg"
  },
  {
    id: 16,
    courseName: "iOS App Development",
    technologies: ["Swift", "SwiftUI", "Xcode", "Core Data", "Firebase"],
    status: "upcoming",
    duration: "5 Months",
    image: "/images/ios.jpg"
  },
  {
    id: 17,
    courseName: "UI/UX Design",
    technologies: ["Figma", "Adobe XD", "Wireframing", "Prototyping", "User Research"],
    status: "active",
    duration: "3 Months",
    image: "/images/ui-ux.jpg"
  },
  {
    id: 18,
    courseName: "Database Management",
    technologies: ["SQL", "MySQL", "PostgreSQL", "MongoDB", "Database Design", "Normalization"],
    status: "active",
    duration: "3 Months",
    image: "/images/database.jpg"
  },
  {
    id: 19,
    courseName: "Data Structures & Algorithms",
    technologies: ["Java", "C++", "Arrays", "Linked Lists", "Trees", "Graphs", "Dynamic Programming"],
    status: "upcoming",
    duration: "4 Months",
    image: "/images/dsa.jpg"
  },
  {
    id: 20,
    courseName: "Software Testing & Automation",
    technologies: ["Manual Testing", "Selenium", "Java", "Postman", "API Testing", "JMeter"],
    status: "active",
    duration: "4 Months",
    image: "/images/testing.jpg"
  }
];

export default courses