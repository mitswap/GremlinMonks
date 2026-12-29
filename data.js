/* ------------------------------------------------------------------
   GremlinMonks: contact details and the "How we work" text.
   Achievements and team members are NOT here. Add them on the website
   itself: select "Admin" at the bottom of the page and sign in.
------------------------------------------------------------------- */
const SITE = {
  // Only needed if you use your own domain. Example: "username/repository"
  repo: "",

  email: "gremlinmonks@gmail.com",
  links: [
    { label: "GitHub", url: "https://github.com/mitswap" },
    { label: "LinkedIn", url: "https://www.linkedin.com/" },
    { label: "Devpost", url: "https://devpost.com/" }
  ],

  hours: [
    { hour: 0,  title: "Understand",   text: "We study the brief together and agree on the problem, the users and how the result will be judged." },
    { hour: 3,  title: "Define scope", text: "We commit to one idea, set clear priorities and assign responsibilities." },
    { hour: 9,  title: "Prototype",    text: "A basic version works from start to finish, so every later improvement can be demonstrated." },
    { hour: 15, title: "Develop",      text: "We build the core features in full and refine the design and user experience." },
    { hour: 20, title: "Test",         text: "The whole team tests the product, fixes what fails and removes what is not ready." },
    { hour: 24, title: "Present",      text: "We submit the project with clear documentation and a rehearsed presentation." }
  ]
};
