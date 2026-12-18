import { realisticScenePhotos } from "./realisticPhotos.js";
const creativeArtwork = realisticScenePhotos.generativeAiWorkstation;

const unsplashPhoto = (photoId) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=360&q=58&fm=webp`;

export const programArtwork = {
  "artificial-intelligence": unsplashPhoto("photo-1677442136019-21780ecad995"),
  "machine-learning": unsplashPhoto("photo-1555949963-aa79dcee981c"),
  "data-science": unsplashPhoto("photo-1551288049-bebda4e38f71"),
  "web-development": unsplashPhoto("photo-1498050108023-c5249f4df085"),
  "android-development": unsplashPhoto("photo-1607252650355-f7fd0460ccdb"),
  "cyber-security": unsplashPhoto("photo-1550751827-4bd374c3f58b"),
  "java-programming": unsplashPhoto("photo-1515879218367-8466d910aaa4"),
  "python-programming": unsplashPhoto("photo-1526379095098-d400fd0bf935"),
  "cloud-computing": unsplashPhoto("photo-1451187580459-43490279c0fa"),
  "embedded-systems": unsplashPhoto("photo-1518770660439-4636190af475"),
  "internet-of-things": unsplashPhoto("photo-1519389950473-47ba0277781c"),
  "hybrid-electric-vehicle": unsplashPhoto("photo-1593941707882-a5bba14938c7"),
  robotics: unsplashPhoto("photo-1485827404703-89b55fcc595e"),
  "construction-planning": unsplashPhoto("photo-1503387762-592deb58ef4e"),
  "ic-engine-design": unsplashPhoto("photo-1486262715619-67b85e0b08d3"),
  autocad: unsplashPhoto("photo-1581092580497-e0d23cbdf1dc"),
  vlsi: unsplashPhoto("photo-1519389950473-47ba0277781c"),
  "human-resources": unsplashPhoto("photo-1521737711867-e3b97375f902"),
  finance: unsplashPhoto("photo-1460925895917-afdab827c52f"),
  "sales-and-marketing": unsplashPhoto("photo-1552664730-d307ca884978"),
  "digital-marketing": unsplashPhoto("photo-1432888622747-4eb9a8efeb07"),
  "stock-market": unsplashPhoto("photo-1611974789855-9c2a0a7236a3"),
  "business-communication": unsplashPhoto("photo-1522071820081-009f0129c71c"),
  "ui-ux-design": unsplashPhoto("photo-1558655146-d09347e92766"),
  "social-media-marketing": unsplashPhoto("photo-1611162617474-5b21e879e113"),
  "content-creation": unsplashPhoto("photo-1492619375914-88005aa9e8fb"),
  "generative-ai": creativeArtwork,
  "graphic-design": unsplashPhoto("photo-1541701494587-cb58502866ab"),
  "genetics-nano-technology": unsplashPhoto("photo-1532187643603-ba119ca4109e"),
  "clinical-research-trials": unsplashPhoto("photo-1576091160399-112ba8d25d1d"),
  "counselling-psychology": unsplashPhoto("photo-1573497620053-ea5300f94f21"),
  "forensic-psychology": unsplashPhoto("photo-1529156069898-49953e39b3ac"),
  "neurobiology-brain-sciences": unsplashPhoto("photo-1535320903710-d993d3d77d29"),
  "biostatistics-for-life-sciences": unsplashPhoto("photo-1559757175-5700dde675bc"),
  "medical-writing-scientific-communication": unsplashPhoto("photo-1576765608535-5f04d1e3f289"),
};

export const categoryArtwork = {
  "Computer Science & IT": programArtwork["artificial-intelligence"],
  "Electronics & Communication Engineering": programArtwork["embedded-systems"],
  "Mechanical Engineering": programArtwork["hybrid-electric-vehicle"],
  "Civil Engineering": programArtwork["construction-planning"],
  "Mech & Civil Eng": programArtwork["hybrid-electric-vehicle"],
  "Business & Finance Programs": programArtwork.finance,
  "Creative & Design Programs": programArtwork["graphic-design"],
  "Life Sciences": programArtwork["genetics-nano-technology"],
};