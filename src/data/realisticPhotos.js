const buildUnsplashUrl = (photoId, width = 720, quality = 65) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=${quality}&fm=webp`;

const buildAvatarUrl = (photoId, size = 128) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&crop=faces&w=${size}&h=${size}&q=60&fm=webp`;

const buildPexelsAvatarUrl = (photoId, size = 128) =>
  `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg?auto=compress&cs=tinysrgb&w=${size}&h=${size}&fit=crop&dpr=1`;

export const realisticScenePhotos = {
  // Real students & professionals collaborating and building projects
  heroStudentsCollaborating: buildUnsplashUrl("photo-1522202176988-66273c2fd55f", 840, 65),
  guidedMentorshipSession: buildUnsplashUrl("photo-1531482615713-2afd69097998", 720, 65),
  focusedCodingLaptop: buildUnsplashUrl("photo-1523240795612-9a054b0db644", 720, 65),
  teamProjectWorkshop: buildUnsplashUrl("photo-1517245386807-bb43f82c33c4", 720, 65),
  careerReadyGraduate: buildUnsplashUrl("photo-1542744173-8e7e53415bb0", 720, 65),
  aiEngineeringLab: buildUnsplashUrl("photo-1555949963-aa79dcee981c", 720, 65),
  engineeringHardwareLab: buildUnsplashUrl("photo-1518770660439-4636190af475", 720, 65),
  businessAnalyticsSession: buildUnsplashUrl("photo-1552664730-d307ca884978", 720, 65),
  creativeDesignStudio: buildUnsplashUrl("photo-1558655146-d09347e92766", 720, 65),
  generativeAiWorkstation: buildUnsplashUrl("photo-1677442136019-21780ecad995", 360, 60),
};

// Portraits are keyed by the person, with gender recorded alongside the URL so
// both mentor and testimonial UI consistently show a matching, unique portrait.
const personPortraits = {
  "Rahul Singh": { gender: "male", id: "19425131" },
  "Archana S": { gender: "female", id: "36951576" },
  "Surya R": { gender: "male", id: "36876208" },
  "Tanya D": { gender: "female", id: "18890945" },
  Ravindra: { gender: "male", id: "31623365" },
  Muskan: { gender: "female", id: "39002915" },
  Tanishq: { gender: "male", id: "3400560" },
  "Suvidha Sharma": { gender: "female", id: "35157621" },
  "Ananya Rao": { gender: "female", id: "30641142" },
  "Anjali Nair": { gender: "female", id: "32806347" },
  "Aditya Shetty": { gender: "male", id: "14396230" },
  "Suresh Narayanan": { gender: "male", id: "13655412" },
  Parul: { gender: "female", id: "17450831" },
  Aananditha: { gender: "female", id: "14030698" },
  "Sandra J": { gender: "female", id: "15602469" },
  "Joju KJ": { gender: "male", id: "3400567" },
  "Meera T": { gender: "female", id: "34602398" },
  "Rithvik S": { gender: "male", id: "18848085" },
  "Kavya N": { gender: "female", id: "17184867" },
  "Devika R": { gender: "female", id: "7209536" },
  "Ishaan V": { gender: "male", id: "1067622" },
  "Tanvi R": { gender: "female", id: "8584431" },
  "Arjun K": { gender: "male", id: "4763665" },
  "Akash Menon": { gender: "male", id: "11732718" },
};

const portraitUrl = ({ id }) => buildPexelsAvatarUrl(id);

const usedPortraitIds = Object.values(personPortraits).map(({ id }) => id);
if (new Set(usedPortraitIds).size !== usedPortraitIds.length) {
  throw new Error("Each mentor and testimonial must have a unique portrait image.");
}

export const getPersonPortrait = (person) => {
  const portrait = personPortraits[person.name];
  return portrait?.gender === person.gender ? portraitUrl(portrait) : undefined;
};

export const mentorAvatars = Object.fromEntries(
  Object.entries(personPortraits).slice(0, 12).map(([name, portrait]) => [name, portraitUrl(portrait)]),
);

export const testimonialAvatars = Object.fromEntries(
  Object.entries(personPortraits).slice(12).map(([name, portrait]) => [name, portraitUrl(portrait)]),
);
