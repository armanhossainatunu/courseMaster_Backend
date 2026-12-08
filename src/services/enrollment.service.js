const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

const enrollCourse = async (studentId, courseId, batchId = null) => {
  const course = await Course.findById(courseId);
  if (!course) throw new Error("Course not found");

  const existing = await Enrollment.findOne({ student: studentId, course: courseId });
  if (existing) throw new Error("Already enrolled in this course");

  if (batchId && !course.batches.id(batchId)) throw new Error("Invalid batch for this course");

  return Enrollment.create({
    student: studentId,
    course: courseId,
    batchId: batchId || undefined,
    progress: { completedLessons: [], percent: 0 },
  });
};

const getMyEnrollments = async (studentId) => Enrollment.find({ student: studentId })
  .populate("course", "title instructorName price category tags")
  .sort({ createdAt: -1 });

const completeLesson = async (studentId, enrollId, lessonId) => {
  const enrollment = await Enrollment.findOne({ _id: enrollId, student: studentId });
  if (!enrollment) throw new Error("Enrollment not found");

  const course = await Course.findById(enrollment.course);
  if (!course) throw new Error("Course not found");
  const lessonExists = course.syllabus.some((module) => module.lessons.id(lessonId));
  if (!lessonExists) throw new Error("Lesson does not belong to this course");

  const alreadyDone = enrollment.progress.completedLessons.some((id) => String(id) === String(lessonId));
  if (!alreadyDone) enrollment.progress.completedLessons.push(lessonId);

  const totalLessons = course.syllabus.reduce((sum, module) => sum + module.lessons.length, 0);
  enrollment.progress.percent = totalLessons
    ? Math.round((enrollment.progress.completedLessons.length / totalLessons) * 100)
    : 0;

  await enrollment.save();
  return enrollment;
};

module.exports = { enrollCourse, getMyEnrollments, completeLesson };
