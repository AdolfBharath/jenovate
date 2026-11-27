import { Quote } from "lucide-react";

const portraitFromPublic = (fileName) => `/unloximages/${fileName}`;

const stories = [
  {
    quote: "The internship experience was a game changer. I got placed within 2 weeks of completion!",
    name: "Sneha P.",
    track: "Data Science",
    initials: "SP",
    portrait: portraitFromPublic("istockphoto-2086191863-612x612.png"),
    college: "Jain (Deemed-to-be University)",
  },
  {
    quote: "Practical projects helped me build a strong portfolio. The learning was highly documented and structured.",
    name: "Aryan K.",
    track: "Web Development",
    initials: "AK",
    portrait: portraitFromPublic("photo-1517487313006-d80558d7a5cb.png"),
    college: "Manipal Institute of Technology (MIT)",
  },
  {
    quote: "Mentors were extremely helpful. The career support team really pushes you to do your best.",
    name: "Rohan D.",
    track: "Digital Marketing",
    initials: "RD",
    portrait: portraitFromPublic("photo-1598096969068-7f52cac10c83.avif"),
    college: "Vellore Institute of Technology (VIT)",
  },
  {
    quote: "Jenovate has been a game-changer for my career. The mentorship and guidance helped me shape my skills and feel ready for industry work.",
    name: "Mansi",
    track: "Web Development",
    initials: "M",
    portrait: portraitFromPublic("photo-1632507273499-df468b359d7d.png"),
    college: "SRM Institute of Science and Technology",
  },
  {
    quote: "The mentorship exceeded my expectations. The focus on helping students become industry-ready really stood out.",
    name: "Harshit Singh",
    track: "Cyber Security",
    initials: "HS",
    portrait: portraitFromPublic("photo-1637589308599-3478cc55510d.png"),
    college: "RV College of Engineering",
  },
  {
    quote: "I’m grateful for the support and the experience. The guidance helped me feel more confident about my next steps.",
    name: "Rahul Kumar",
    track: "Artificial Intelligence",
    initials: "RK",
    portrait: portraitFromPublic("photo-1637589381587-f8f416046fb4.png"),
    college: "Christ University",
  },
  {
    quote: "The mentorship and practical learning made a real difference. I’m thankful for the support along the way.",
    name: "Suraj Sharma",
    track: "Data Science",
    initials: "SS",
    portrait: portraitFromPublic("photo-1648824110782-064ca6da56f0.png"),
    college: "BMS College of Engineering",
  },
  {
    quote: "The guidance I received was valuable and thoughtful. It helped me keep moving forward with confidence.",
    name: "Rohit",
    track: "VLSI",
    initials: "R",
    portrait: portraitFromPublic("photo-1725033489648-a819750348eb.png"),
    college: "Ramaiah Institute of Technology",
  },
  {
    quote: "The team’s commitment to helping students grow came through in every part of the program.",
    name: "Harendra",
    track: "Sales & Marketing",
    initials: "H",
    portrait: portraitFromPublic("photo-1770853800429-06a55a4a7124.png"),
    college: "PES University",
  },
  {
    quote: "The mentorship was a cornerstone of my career growth. I felt supported as I built new skills.",
    name: "Yash",
    track: "Cloud Computing",
    initials: "Y",
    portrait: portraitFromPublic("premium_photo-1681505727452-93076a810bb5.png"),
    college: "Amity University",
  },
  {
    quote: "Thank you for the encouragement and guidance. It helped make my learning journey more focused.",
    name: "Apurv",
    track: "Python",
    initials: "A",
    portrait: portraitFromPublic("premium_photo-1682091992663-2e4f4a5534ba.avif"),
    college: "National Institute of Technology Karnataka",
  },
  {
    quote: "The mentoring helped me connect what I was learning with the kind of work I want to do.",
    name: "Yashpal",
    track: "Digital Marketing",
    initials: "Y",
    college: "Delhi Technological University",
  },
];

function LearnerStoriesSection() {
  const storyRows = [stories.slice(0, 6), stories.slice(6)];

  return (
    <section className="learner-stories-section" id="learner-stories" aria-labelledby="learner-stories-title">
      <header className="career-section-heading">
        <p className="career-eyebrow">Real stories, real progress</p>
        <h2 id="learner-stories-title">From Learning to Earning</h2>
        <p>Small steps, practical skills, and progress worth sharing. College affiliations are unverified.</p>
      </header>
      <div className="learner-stories-marquee" aria-label="Learner stories">
        {storyRows.map((rowStories, rowIndex) => (
          <div className={`learner-stories-row ${rowIndex === 1 ? "is-reversed" : ""}`} key={rowIndex}>
            <div className="learner-stories-track">
              {[0, 1].map((copyIndex) => (
                <div className="learner-stories-set" key={copyIndex} aria-hidden={copyIndex === 1}>
                  {rowStories.map((story) => (
                    <article className="learner-story-card" key={`${copyIndex}-${story.name}`}>
                      <div className="story-card-profile">
                        <span className={`story-avatar ${story.portrait ? "" : "has-fallback"}`} aria-hidden="true">
                          {story.portrait && <img src={story.portrait} alt="" loading="lazy" onError={(event) => {
                            event.currentTarget.remove();
                            event.currentTarget.parentElement.classList.add("has-fallback");
                          }} />}
                          <span>{story.initials}</span>
                        </span>
                        <div className="story-person">
                          <strong>{story.name}</strong>
                          <span>{story.college}</span>
                        </div>
                        <span className="story-quote-icon" aria-hidden="true"><Quote size={16} /></span>
                      </div>
                      <span className="story-track-label">{story.track}</span>
                      <blockquote>{story.quote}</blockquote>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default LearnerStoriesSection;
