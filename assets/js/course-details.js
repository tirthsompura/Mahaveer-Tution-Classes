
(() => {
  "use strict";

  const courses = {
    cbse: {
      name: "CBSE All Subjects",
      title: "Std: 1 to 10 for All Subjects",
      description:
        "Complete CBSE board tuition for students from Standard 1 to 10, with clear explanations, regular practice and personal guidance.",
      image: "assets/img/cbsc-board-class-landscape.png",
      alt: "CBSE Board all subjects",
      subjects: [
        "English",
        "Mathematics",
        "Science",
        "Social Science",
        "Hindi",
        "Computer Studies"
      ],
      mentor: "CBSE All Subjects"
    },

    gseb: {
      name: "GSEB All Subjects",
      title: "Std: 1 to 10 for All Subjects",
      description:
        "Learn all major subjects of the Gujarat State Board with easy explanations, concept-based learning and regular practice.",
      image: "assets/img/gseb-board-class-landscape.png",
      alt: "GSEB Board all subjects",
      subjects: [
        "Gujarati",
        "English",
        "Mathematics",
        "Science",
        "Social Science"
      ],
      mentor: "GSEB All Subjects"
    },

    "gujarat-english": {
      name: "Gujarat Board English Medium",
      title: "Std: 1 to 10 for All Subjects",
      description:
        "Quality Gujarat Board tuition in English Medium for Standard 1 to 10, focusing on strong concepts and academic improvement.",
      image: "assets/img/gujarat-board-english-medium.png",
      alt: "Gujarat Board English Medium",
      subjects: [
        "English",
        "Mathematics",
        "Science",
        "Social Science",
        "Gujarati"
      ],
      mentor: "Gujarat Board English Medium"
    },

    "gujarat-gujarati": {
      name: "Gujarat Board Gujarati Medium",
      title: "Std: 1 to 10 for All Subjects",
      description:
        "Quality Gujarat Board tuition in Gujarati Medium for Standard 1 to 10, with simple explanations and regular subject practice.",
      image: "assets/img/gujarat-board-gujarati-medium.png",
      alt: "Gujarat Board Gujarati Medium",
      subjects: [
        "Gujarati",
        "English",
        "Mathematics",
        "Science",
        "Social Science"
      ],
      mentor: "Gujarat Board Gujarati Medium"
    }
  };

  const selectedCourse =
    new URLSearchParams(window.location.search).get("course") || "cbse";
	console.log("Course JS loaded:", selectedCourse);

  const course = courses[selectedCourse] || courses.cbse;

  const crumb = document.getElementById("course-crumb");
  const title = document.getElementById("course-title");
  const description = document.getElementById("course-description");
  const image = document.getElementById("course-hero-image");
  const learnList = document.getElementById("course-learn-list");
  const mentorTitle = document.querySelector("#mentor-course-title small");

  if (crumb) crumb.textContent = course.name;
  if (title) title.textContent = course.title;
  if (description) description.textContent = course.description;

	if (image) {
	  image.setAttribute("src", course.image);
	  image.setAttribute("alt", course.alt);

	  image.onerror = function () {
		console.error("Course image not found:", course.image);
	  };
	}

  if (learnList) {
    learnList.replaceChildren();

    course.subjects.forEach((subject) => {
      const li = document.createElement("li");
      li.textContent = subject;
      learnList.appendChild(li);
    });
  }

  if (mentorTitle) {
    mentorTitle.textContent = course.mentor;
  }

  document.title = course.name + " — Mahaveer Tution Classes";

  const metaDescription = document.querySelector(
    'meta[name="description"]'
  );

  if (metaDescription) {
    metaDescription.content = course.description;
  }
})();
