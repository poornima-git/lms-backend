
// server/routes/allRoutes.js

const express = require('express')
const router = new express.Router()

// Controllers
const userController = require('../controllers/userController')
const courseController = require('../controllers/courseController')
const enrollmentController = require('../controllers/enrollmentController')
const lessonController = require('../controllers/lessonController')
const quizController = require('../controllers/quizController')
const quizResultController = require('../controllers/quizResultController')
const progressController = require('../controllers/progressController')
const reviewController = require('../controllers/reviewController')
const certificateController = require('../controllers/certificateController')
const adminController = require('../controllers/adminController')


// Middlewares
const authMiddleware = require('../middleware/authMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')
const roleMiddleware = require('../middleware/roleMiddleware')
const upload = require('../middleware/multerMiddleware')

// -----------------------------------------
// PUBLIC ROUTES
// -----------------------------------------

// Authentication
router.post('/register', userController.registerController)
router.post('/login', userController.loginController)

// Public courses
router.get('/home-courses', courseController.getHomeCoursesController)
router.get('/courses', courseController.getAllCoursesController)
router.get('/courses/:courseId', courseController.getSingleCourseController)

// Public course reviews
router.get('/courses/:courseId/reviews', reviewController.getCourseReviewsController)


// -----------------------------------------
// USER / PROFILE ROUTES
// -----------------------------------------

router.get(
    '/profile',
    authMiddleware,
    userController.getProfileController
)

router.put(
    '/profile',
    authMiddleware,
    upload.single('picture'),
    userController.updateProfileController
)


// -----------------------------------------
// STUDENT ROUTES
// -----------------------------------------

// Enroll in a course
router.post(
    '/enroll',
    authMiddleware,
    roleMiddleware('student'),
    enrollmentController.enrollCourseController
)

// Get enrolled courses
router.get(
    '/my-courses',
    authMiddleware,
    roleMiddleware('student'),
    enrollmentController.getMyCoursesController
)

// Check enrollment
router.get(
    '/check-enrollment/:courseId',
    authMiddleware,
    roleMiddleware('student'),
    enrollmentController.checkEnrollmentController
)

// Course lessons
router.get(
    '/course/:courseId/lessons',
    authMiddleware,
    roleMiddleware('student', 'instructor', 'admin'),
    lessonController.getCourseLessonsController
)

router.get(
    '/lessons/:lessonId',
    authMiddleware,
    roleMiddleware('student', 'instructor', 'admin'),
    lessonController.getSingleLessonController
)

// Complete lesson
router.post(
    '/lessons/:lessonId/complete',
    authMiddleware,
    roleMiddleware('student'),
    progressController.completeLessonController
)

// Student progress
router.get(
    '/my-progress',
    authMiddleware,
    roleMiddleware('student'),
    progressController.getMyProgressController
)

router.get(
    '/course/:courseId/progress',
    authMiddleware,
    roleMiddleware('student'),
    progressController.getCourseProgressController
)

// Student quizzes
router.get(
    '/course/:courseId/quizzes',
    authMiddleware,
    roleMiddleware('student', 'instructor', 'admin'),
    quizController.getCourseQuizzesController
)

router.get(
    '/quizzes/:quizId',
    authMiddleware,
    roleMiddleware('student', 'instructor', 'admin'),
    quizController.getSingleQuizController
)

router.post(
    '/quizzes/:quizId/submit',
    authMiddleware,
    roleMiddleware('student'),
    quizResultController.submitQuizController
)

// Student quiz results
router.get(
    '/my-quiz-results',
    authMiddleware,
    roleMiddleware('student'),
    quizResultController.getMyQuizResultsController
)

// Student certificates
router.get(
    '/my-certificates',
    authMiddleware,
    roleMiddleware('student'),
    certificateController.getMyCertificatesController
)

router.get(
    '/certificates/:certificateId',
    authMiddleware,
    roleMiddleware('student'),
    certificateController.getSingleCertificateController
)

// Student reviews
router.post(
    '/reviews',
    authMiddleware,
    roleMiddleware('student'),
    reviewController.addReviewController
)

router.put(
    '/reviews/:reviewId',
    authMiddleware,
    roleMiddleware('student'),
    reviewController.updateReviewController
)

router.delete(
    '/reviews/:reviewId',
    authMiddleware,
    roleMiddleware('student'),
    reviewController.deleteReviewController
)


// -----------------------------------------
// INSTRUCTOR ROUTES
// -----------------------------------------

// Instructor courses
router.post(
    '/instructor/courses',
    authMiddleware,
    roleMiddleware('instructor'),
    upload.single('image'),
    courseController.addCourseController
)

router.get(
    '/instructor/courses',
    authMiddleware,
    roleMiddleware('instructor'),
    courseController.getInstructorCoursesController
)

router.put(
    '/instructor/courses/:courseId',
    authMiddleware,
    roleMiddleware('instructor'),
    upload.single('image'),
    courseController.updateCourseController
)

router.delete(
    '/instructor/courses/:courseId',
    authMiddleware,
    roleMiddleware('instructor'),
    courseController.deleteCourseController
)

// Instructor lessons
router.post(
    '/instructor/lessons',
    authMiddleware,
    roleMiddleware('instructor'),
    upload.single('file'),
    lessonController.addLessonController
)

router.put(
    '/instructor/lessons/:lessonId',
    authMiddleware,
    roleMiddleware('instructor'),
    upload.single('file'),
    lessonController.updateLessonController
)

router.delete(
    '/instructor/lessons/:lessonId',
    authMiddleware,
    roleMiddleware('instructor'),
    lessonController.deleteLessonController
)

// Instructor quizzes
router.post(
    '/instructor/quizzes',
    authMiddleware,
    roleMiddleware('instructor'),
    quizController.addQuizController
)

router.put(
    '/instructor/quizzes/:quizId',
    authMiddleware,
    roleMiddleware('instructor'),
    quizController.updateQuizController
)

router.delete(
    '/instructor/quizzes/:quizId',
    authMiddleware,
    roleMiddleware('instructor'),
    quizController.deleteQuizController
)

// Instructor quiz results
router.get(
    '/instructor/quizzes/:quizId/results',
    authMiddleware,
    roleMiddleware('instructor'),
    quizResultController.getQuizResultsController
)

// Instructor reviews
router.get(
    '/instructor/reviews',
    authMiddleware,
    roleMiddleware('instructor'),
    reviewController.getInstructorReviewsController
)

// Instructor students
router.get(
    '/instructor/students',
    authMiddleware,
    roleMiddleware('instructor'),
    enrollmentController.getInstructorStudentsController
)


// Generate quiz questions using AI
router.post(
    '/instructor/quizzes/ai-generate',
    authMiddleware,
    roleMiddleware('instructor'),
    quizController.generateAIQuizController
)



// -----------------------------------------
// ADMIN ROUTES
// -----------------------------------------

// Admin dashboard
router.get(
    '/admin/dashboard',
    authMiddleware,
    adminMiddleware,
    adminController.getAdminDashboardController
)

// Admin users
router.get(
    '/admin/users',
    authMiddleware,
    adminMiddleware,
    adminController.getAllUsersController
)

router.post(
    '/admin/users',
    authMiddleware,
    adminMiddleware,
    adminController.adminAddUserController
)

router.put(
    '/admin/users/:userId/status',
    authMiddleware,
    adminMiddleware,
    adminController.updateUserStatusController
)

router.put(
    '/admin/users/:userId/role',
    authMiddleware,
    adminMiddleware,
    adminController.updateUserRoleController
)

router.delete(
    '/admin/users/:userId',
    authMiddleware,
    adminMiddleware,
    adminController.deleteUserController
)

// Admin courses
router.get(
    '/admin/courses',
    authMiddleware,
    adminMiddleware,
    courseController.getAllCoursesAdminController
)

router.put(
    '/admin/courses/:courseId/status',
    authMiddleware,
    adminMiddleware,
    courseController.updateCourseStatusController
)

// Admin reviews
router.get(
    '/admin/reviews',
    authMiddleware,
    adminMiddleware,
    reviewController.getAllReviewsAdminController
)

router.put(
    '/admin/reviews/:reviewId/status',
    authMiddleware,
    adminMiddleware,
    reviewController.updateReviewStatusController
)

// Admin certificates
router.get(
    '/admin/certificates',
    authMiddleware,
    adminMiddleware,
    certificateController.getAllCertificatesAdminController
)

router.put(
    '/admin/certificates/:certificateId/status',
    authMiddleware,
    adminMiddleware,
    certificateController.updateCertificateStatusController
)

module.exports = router
