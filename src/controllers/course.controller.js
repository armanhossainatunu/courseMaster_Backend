// controller for course-related routes

const courseService = require("../services/course.service");

const hideQuizAnswers = (course) => {
  const data = course.toObject ? course.toObject() : course;
  for (const module of data.syllabus || []) {
    for (const lesson of module.lessons || []) {
      for (const question of lesson.quiz || []) delete question.correctIndex;
    }
  }
  return data;
};

const getCourses = async (req, res) => {
  try {
    const data = await courseService.getCourses(req.query);
    data.courses = data.courses.map(hideQuizAnswers);
    res.json(data);
  } catch (err) {
    console.error("Get courses error:", err.message);
    res.status(400).json({ message: err.message || "Failed to fetch courses" });
  }
};

const getCourseById = async (req, res) => {
  try {
    const course = await courseService.getCourseById(req.params.id);
    res.json(hideQuizAnswers(course));
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

module.exports = { getCourses, getCourseById };
