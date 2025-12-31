"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "../../../../contexts/AuthContext";
import { submitQuiz as apiSubmitQuiz } from "../../../../../lib/users-courses-api";
import {
  Play,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Circle,
  PlayCircle,
  FileText,
  Award,
  BookOpen,
  Menu,
  X,
  ArrowLeft,
  Clock,
  Target,
  ChevronLeft,
} from "lucide-react";

interface Content {
  id: string;
  title: string;
  text?: string | null;
  contentType: "VIDEO" | "TEXT" | "AUDIO" | "DOCUMENT";
  mediaUrl?: string | null;
  duration?: number | null;
  thumbnailUrl?: string | null;
  order: number;
}

interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
  order: number;
}

interface QuizQuestion {
  id: string;
  text: string;
  order: number;
  options: QuizOption[];
}

interface Quiz {
  id: string;
  title: string;
  description?: string | null;
  questions: QuizQuestion[];
  attempts: any[];
}

interface Lesson {
  id: string;
  title: string;
  slug: string;
  order: number;
  contents: Content[];
  quizzes: Quiz[];
  progress?: number | null;
}

interface Module {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  order: number;
  contents: Content[];
  lessons: Lesson[];
  milestone?: any | null;
  progress?: number | null;
}

interface Course {
  id: string;
  title: string;
  description?: string | null;
  tutorName?: string;
  modules: Module[];
  contents: Content[];
  progress?: number | null;
}

type ContentItem = {
  type: "course-content" | "module-content" | "lesson-content" | "quiz";
  content: Content | Quiz;
  parentTitle: string;
  moduleId?: string;
  lessonId?: string;
};

export default function LearningPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params as { id?: string };
  const { token, openLogin } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set()
  );
  const [expandedLessons, setExpandedLessons] = useState<Set<string>>(
    new Set()
  );
  const [currentItem, setCurrentItem] = useState<ContentItem | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizSubmissionResult, setQuizSubmissionResult] = useState<any | null>(
    null
  );
  const [contentSequence, setContentSequence] = useState<ContentItem[]>([]);

  // Build sequential list of all content items
  const buildContentSequence = useCallback(
    (courseData: Course): ContentItem[] => {
      const sequence: ContentItem[] = [];

      // Add course-level contents
      courseData.contents?.forEach((content) => {
        sequence.push({
          type: "course-content",
          content,
          parentTitle: "Course Introduction",
        });
      });

      // Add module-level contents, lessons, and quizzes
      courseData.modules?.forEach((module) => {
        // Add module contents
        module.contents?.forEach((content) => {
          sequence.push({
            type: "module-content",
            content,
            parentTitle: module.title,
            moduleId: module.id,
          });
        });

        // Add lessons and their contents/quizzes
        module.lessons?.forEach((lesson) => {
          // Add lesson contents
          lesson.contents?.forEach((content) => {
            sequence.push({
              type: "lesson-content",
              content,
              parentTitle: `${module.title} > ${lesson.title}`,
              moduleId: module.id,
              lessonId: lesson.id,
            });
          });

          // Add lesson quizzes
          lesson.quizzes?.forEach((quiz) => {
            sequence.push({
              type: "quiz",
              content: quiz as any,
              parentTitle: `${module.title} > ${lesson.title}`,
              moduleId: module.id,
              lessonId: lesson.id,
            });
          });
        });
      });

      return sequence;
    },
    []
  );

  // Get current index in sequence
  const getCurrentIndex = useCallback((): number => {
    if (!currentItem) return -1;
    return contentSequence.findIndex(
      (item) => item.content.id === currentItem.content.id
    );
  }, [currentItem, contentSequence]);

  // Navigate to next/previous content
  const navigateContent = useCallback(
    (direction: "next" | "prev") => {
      const currentIndex = getCurrentIndex();
      if (currentIndex === -1) return;

      const newIndex =
        direction === "next" ? currentIndex + 1 : currentIndex - 1;

      if (newIndex >= 0 && newIndex < contentSequence.length) {
        const newItem = contentSequence[newIndex];
        setCurrentItem(newItem);
        setQuizAnswers({});
        setQuizSubmitted(false);

        // Auto-expand the parent module/lesson in sidebar
        if (newItem.moduleId) {
          setExpandedModules((prev) => new Set(prev).add(newItem.moduleId!));
        }
        if (newItem.lessonId) {
          setExpandedLessons((prev) => new Set(prev).add(newItem.lessonId!));
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [getCurrentIndex, contentSequence]
  );

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await fetch(
          `/api/users-courses/${encodeURIComponent(id)}`,
          {
            method: "GET",
            headers,
            cache: "no-store",
          }
        );
        if (res.status === 401) {
          openLogin();
          throw new Error("Unauthorized");
        }
        if (!res.ok) throw new Error("Failed to load course");
        const data = await res.json();
        if (!mounted) return;
        setCourse(data);

        // Build content sequence
        const sequence = buildContentSequence(data);
        setContentSequence(sequence);

        // Auto-select first available content
        if (sequence.length > 0) {
          const firstItem = sequence[0];
          setCurrentItem(firstItem);

          // Auto-expand first module/lesson if needed
          if (firstItem.moduleId) {
            setExpandedModules(new Set([firstItem.moduleId]));
          }
          if (firstItem.lessonId) {
            setExpandedLessons(new Set([firstItem.lessonId]));
          }
        }
      } catch (err: any) {
        if (!mounted) return;
        setError(err?.message || "Failed to load course");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [id, token, openLogin, buildContentSequence]);

  const toggleModule = useCallback((moduleId: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  }, []);

  const toggleLesson = useCallback((lessonId: string) => {
    setExpandedLessons((prev) => {
      const next = new Set(prev);
      if (next.has(lessonId)) {
        next.delete(lessonId);
      } else {
        next.add(lessonId);
      }
      return next;
    });
  }, []);

  const selectContent = useCallback((item: ContentItem) => {
    setCurrentItem(item);
    setQuizAnswers({});
    setQuizSubmitted(false);
    // Close navigation on mobile
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
      setMobileNavOpen(false);
    }
  }, []);

  const handleQuizAnswer = useCallback(
    (questionId: string, optionId: string) => {
      setQuizAnswers((prev) => ({
        ...prev,
        [questionId]: optionId,
      }));
    },
    []
  );

  const submitQuiz = useCallback(async () => {
    if (!currentItem || currentItem.type !== "quiz") return;
    if (!token) {
      openLogin();
      return;
    }

    setSubmittingQuiz(true);
    setQuizSubmissionResult(null);
    setQuizSubmitted(false);
    setError(null);

    try {
      const answersArr = Object.entries(quizAnswers).map(
        ([questionId, optionId]) => ({ questionId, optionId })
      );
      const res = await apiSubmitQuiz(
        currentItem.content.id,
        answersArr,
        token
      );
      setQuizSubmissionResult(res);
      setQuizSubmitted(true);
    } catch (err: any) {
      setError(err?.message || "Failed to submit quiz");
    } finally {
      setSubmittingQuiz(false);
    }
  }, [currentItem, quizAnswers, token, openLogin]);

  if (!id) return <div className="p-6">Missing course id</div>;

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#D84315] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your course...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-red-600 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold mb-2">Unable to Load Course</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-[#D84315] text-white rounded-lg hover:bg-[#BF360C] transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Top Header */}
      <div className="bg-white border-b border-gray-200 px-3 sm:px-4 py-2 sm:py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
            title="Back to courses"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
            title="Course navigation"
          >
            {mobileNavOpen ? (
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:block p-2 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
            title="Toggle sidebar"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="font-semibold text-sm sm:text-base text-gray-900 line-clamp-1">
              {course.title}
            </h1>
            <p className="text-[10px] sm:text-xs text-gray-500 line-clamp-1">
              by {course.tutorName || "Unknown"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <div className="hidden sm:flex items-center gap-2 sm:gap-3">
            <div className="w-20 sm:w-32 bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-[#D84315] h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.round(course.progress ?? 0)}%` }}
              />
            </div>
            <div className="text-xs sm:text-sm font-medium text-gray-700 whitespace-nowrap">
              {Math.round(course.progress ?? 0)}%
            </div>
          </div>
          <div className="sm:hidden text-xs font-medium text-gray-700">
            {Math.round(course.progress ?? 0)}%
          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileNavOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 max-h-[60vh] overflow-y-auto z-20">
          <MobileCourseNav
            course={course}
            currentItem={currentItem}
            expandedModules={expandedModules}
            expandedLessons={expandedLessons}
            toggleModule={toggleModule}
            toggleLesson={toggleLesson}
            selectContent={selectContent}
          />
        </div>
      )}

      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Desktop Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 hidden lg:flex fixed lg:relative z-10 w-72 xl:w-80 bg-white border-r border-gray-200 h-full transition-transform duration-300 flex-col`}
        >
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#D84315]" />
              Course Content
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto">
            {/* Course-level contents */}
            {course.contents && course.contents.length > 0 && (
              <div className="border-b border-gray-200">
                <div className="p-3 bg-gray-50">
                  <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Getting Started
                  </h3>
                </div>
                {course.contents.map((content) => (
                  <button
                    key={content.id}
                    onClick={() =>
                      selectContent({
                        type: "course-content",
                        content,
                        parentTitle: "Course Introduction",
                      })
                    }
                    className={`w-full text-left p-3 hover:bg-gray-50 transition-colors flex items-center gap-3 ${
                      currentItem?.content.id === content.id
                        ? "bg-orange-50 border-l-4 border-[#D84315]"
                        : ""
                    }`}
                  >
                    {content.contentType === "VIDEO" ? (
                      <PlayCircle className="w-5 h-5 text-gray-400 shrink-0" />
                    ) : (
                      <FileText className="w-5 h-5 text-gray-400 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-gray-900 line-clamp-2">
                        {content.title}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {content.contentType}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Modules */}
            {course.modules?.map((module, moduleIdx) => (
              <div key={module.id} className="border-b border-gray-200">
                <button
                  onClick={() => toggleModule(module.id)}
                  className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center gap-2"
                >
                  {expandedModules.has(module.id) ? (
                    <ChevronDown className="w-4 h-4 text-gray-600 shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-600 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-gray-900 line-clamp-1">
                      Module {moduleIdx + 1}: {module.title}
                    </div>
                    {module.progress !== undefined &&
                      module.progress !== null && (
                        <div className="mt-1 w-full bg-gray-200 rounded-full h-1 overflow-hidden">
                          <div
                            className="bg-green-500 h-1 rounded-full transition-all duration-300"
                            style={{ width: `${module.progress}%` }}
                          />
                        </div>
                      )}
                  </div>
                </button>

                {expandedModules.has(module.id) && (
                  <div className="bg-white">
                    {/* Module contents */}
                    {module.contents?.map((content) => (
                      <button
                        key={content.id}
                        onClick={() =>
                          selectContent({
                            type: "module-content",
                            content,
                            parentTitle: module.title,
                            moduleId: module.id,
                          })
                        }
                        className={`w-full text-left p-3 pl-9 hover:bg-gray-50 transition-colors flex items-center gap-3 ${
                          currentItem?.content.id === content.id
                            ? "bg-orange-50 border-l-4 border-[#D84315]"
                            : ""
                        }`}
                      >
                        {content.contentType === "VIDEO" ? (
                          <PlayCircle className="w-4 h-4 text-gray-400 shrink-0" />
                        ) : (
                          <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm text-gray-900 line-clamp-2">
                            {content.title}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {content.contentType}
                          </div>
                        </div>
                      </button>
                    ))}

                    {/* Lessons */}
                    {module.lessons?.map((lesson, lessonIdx) => (
                      <div key={lesson.id}>
                        <button
                          onClick={() => toggleLesson(lesson.id)}
                          className="w-full text-left p-3 pl-9 hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                          {expandedLessons.has(lesson.id) ? (
                            <ChevronDown className="w-3 h-3 text-gray-500 shrink-0" />
                          ) : (
                            <ChevronRight className="w-3 h-3 text-gray-500 shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm text-gray-700 line-clamp-1">
                              Lesson {lessonIdx + 1}: {lesson.title}
                            </div>
                            {lesson.progress !== undefined &&
                              lesson.progress !== null && (
                                <div className="mt-1 w-full bg-gray-200 rounded-full h-0.5 overflow-hidden">
                                  <div
                                    className="bg-blue-500 h-0.5 rounded-full transition-all duration-300"
                                    style={{ width: `${lesson.progress}%` }}
                                  />
                                </div>
                              )}
                          </div>
                        </button>

                        {expandedLessons.has(lesson.id) && (
                          <div>
                            {/* Lesson contents */}
                            {lesson.contents?.map((content) => (
                              <button
                                key={content.id}
                                onClick={() =>
                                  selectContent({
                                    type: "lesson-content",
                                    content,
                                    parentTitle: `${module.title} > ${lesson.title}`,
                                    moduleId: module.id,
                                    lessonId: lesson.id,
                                  })
                                }
                                className={`w-full text-left p-2 pl-16 hover:bg-gray-50 transition-colors flex items-center gap-2 ${
                                  currentItem?.content.id === content.id
                                    ? "bg-orange-50 border-l-4 border-[#D84315]"
                                    : ""
                                }`}
                              >
                                {content.contentType === "VIDEO" ? (
                                  <PlayCircle className="w-4 h-4 text-gray-400 shrink-0" />
                                ) : (
                                  <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                                )}
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm text-gray-900 line-clamp-2">
                                    {content.title}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {content.contentType}
                                  </div>
                                </div>
                              </button>
                            ))}

                            {/* Quizzes */}
                            {lesson.quizzes?.map((quiz) => (
                              <button
                                key={quiz.id}
                                onClick={() =>
                                  selectContent({
                                    type: "quiz",
                                    content: quiz as any,
                                    parentTitle: `${module.title} > ${lesson.title}`,
                                    moduleId: module.id,
                                    lessonId: lesson.id,
                                  })
                                }
                                className={`w-full text-left p-2 pl-16 hover:bg-gray-50 transition-colors flex items-center gap-2 ${
                                  currentItem?.content.id === quiz.id
                                    ? "bg-orange-50 border-l-4 border-[#D84315]"
                                    : ""
                                }`}
                              >
                                <Award className="w-4 h-4 text-yellow-500 shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm text-gray-900 line-clamp-2">
                                    {quiz.title}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {quiz.questions?.length || 0} questions
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-gray-50 min-h-0">
          {currentItem ? (
            <div className="max-w-4xl mx-auto p-3 sm:p-4 md:p-6">
              {/* Breadcrumb */}
              <div className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4 line-clamp-1">
                <span>{currentItem.parentTitle}</span>
              </div>

              {/* Content Rendering */}
              {currentItem.type === "quiz" ? (
                <QuizView
                  quiz={currentItem.content as any}
                  answers={quizAnswers}
                  submitted={quizSubmitted}
                  onAnswer={handleQuizAnswer}
                  onSubmit={submitQuiz}
                  submitting={submittingQuiz}
                  submissionResult={quizSubmissionResult}
                />
              ) : (
                <ContentView content={currentItem.content as Content} />
              )}

              {/* Navigation Buttons */}
              <NavigationButtons
                currentIndex={getCurrentIndex()}
                totalItems={contentSequence.length}
                onNavigate={navigateContent}
                blockNext={currentItem.type === "quiz" && !quizSubmitted}
                blockReason={
                  currentItem.type === "quiz" && !quizSubmitted
                    ? "Please submit the quiz to continue"
                    : undefined
                }
              />
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center p-4 sm:p-6">
              <div>
                <Target className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2">
                  Start Your Learning Journey
                </h3>
                <p className="text-sm sm:text-base text-gray-500">
                  {typeof window !== "undefined" && window.innerWidth < 1024
                    ? "Tap the menu to select a lesson"
                    : "Select a lesson from the sidebar to begin"}
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

// Content View Component
function ContentView({ content }: { content: Content }) {
  return (
    <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-gray-200">
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2">
              {content.title}
            </h2>
            <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-500 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-md font-medium">
                {content.contentType === "VIDEO" && (
                  <PlayCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                )}
                {content.contentType === "TEXT" && (
                  <FileText className="w-3 h-3 sm:w-4 sm:h-4" />
                )}
                {content.contentType}
              </span>
              {content.duration && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                  {content.duration} min
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {content.contentType === "VIDEO" && content.mediaUrl && (
          <div className="mb-4 sm:mb-6">
            <div className="aspect-video bg-black rounded-md sm:rounded-lg overflow-hidden">
              <video
                controls
                className="w-full h-full"
                poster={content.thumbnailUrl || undefined}
                playsInline
              >
                <source src={content.mediaUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        )}

        {content.text && (
          <div className="prose prose-sm sm:prose prose-gray max-w-none">
            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed text-sm sm:text-base">
              {content.text}
            </div>
          </div>
        )}

        {content.contentType === "TEXT" && !content.text && (
          <div className="text-center py-8 sm:py-12 text-gray-400">
            <FileText className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 opacity-50" />
            <p className="text-sm sm:text-base">No content available</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Quiz View Component
function QuizView({
  quiz,
  answers,
  submitted,
  onAnswer,
  onSubmit,
  submitting,
  submissionResult,
}: {
  quiz: Quiz;
  answers: Record<string, string>;
  submitted: boolean;
  onAnswer: (questionId: string, optionId: string) => void;
  onSubmit: () => void;
  submitting?: boolean;
  submissionResult?: any;
}) {
  const allQuestionsAnswered = quiz.questions.every((q) => answers[q.id]);

  const calculateScore = () => {
    let correct = 0;
    quiz.questions.forEach((question) => {
      const selectedOptionId = answers[question.id];
      const selectedOption = question.options.find(
        (opt) => opt.id === selectedOptionId
      );
      if (selectedOption?.isCorrect) correct++;
    });
    return {
      correct,
      total: quiz.questions.length,
      percentage: Math.round((correct / quiz.questions.length) * 100),
    };
  };

  let score: {
    correct: number | null;
    total: number;
    percentage: number;
  } | null = null;
  if (submitted) {
    if (submissionResult && typeof submissionResult.score === "number") {
      score = {
        correct: submissionResult.correct ?? null,
        total: quiz.questions.length,
        percentage: Math.round(submissionResult.score),
      };
    } else {
      score = calculateScore();
    }
  }

  return (
    <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-gray-200 bg-linear-to-r from-yellow-50 to-orange-50">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="p-2 sm:p-3 bg-yellow-100 rounded-lg shrink-0">
            <Award className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-1">
              {quiz.title}
            </h2>
            {quiz.description && (
              <p className="text-sm sm:text-base text-gray-600">
                {quiz.description}
              </p>
            )}
            <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">
              {quiz.questions.length}{" "}
              {quiz.questions.length === 1 ? "question" : "questions"}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
        {submitted && score && (
          <div
            className={`p-6 rounded-lg ${
              score.percentage >= 70
                ? "bg-green-50 border-2 border-green-200"
                : "bg-red-50 border-2 border-red-200"
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${
                  score.percentage >= 70
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {score.percentage}%
              </div>
              <div>
                <h3
                  className={`text-lg font-semibold ${
                    score.percentage >= 70 ? "text-green-900" : "text-red-900"
                  }`}
                >
                  {score.percentage >= 70
                    ? "Great Job! 🎉"
                    : "Keep Practicing!"}
                </h3>
                {submissionResult ? (
                  <p className={score.percentage >= 70 ? "text-green-700" : "text-red-700"}>
                    {submissionResult.passed ? "You passed this quiz." : "You did not pass this quiz."} {submissionResult.attemptId ? `Attempt: ${submissionResult.attemptId}.` : null}
                  </p>
                ) : (
                  <p className={score.percentage >= 70 ? "text-green-700" : "text-red-700"}>
                    You scored {score.correct} out of {score.total} questions correctly
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {quiz.questions.map((question, qIdx) => {
          const selectedOptionId = answers[question.id];
          const selectedOption = question.options.find(
            (opt) => opt.id === selectedOptionId
          );

          return (
            <div
              key={question.id}
              className="border border-gray-200 rounded-lg p-5"
            >
              <div className="flex gap-3 mb-4">
                <div className="shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-700">
                  {qIdx + 1}
                </div>
                <h3 className="text-lg font-medium text-gray-900 flex-1">
                  {question.text}
                </h3>
              </div>

              <div className="space-y-2 ml-11">
                {question.options.map((option) => {
                  const isSelected = selectedOptionId === option.id;
                  const showCorrect = submitted && option.isCorrect;
                  const showIncorrect =
                    submitted && isSelected && !option.isCorrect;

                  return (
                    <button
                      key={option.id}
                      onClick={() =>
                        !submitted && onAnswer(question.id, option.id)
                      }
                      disabled={submitted}
                      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                        showCorrect
                          ? "border-green-500 bg-green-50"
                          : showIncorrect
                          ? "border-red-500 bg-red-50"
                          : isSelected
                          ? "border-[#D84315] bg-orange-50"
                          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      } ${submitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            showCorrect
                              ? "border-green-500 bg-green-500"
                              : showIncorrect
                              ? "border-red-500 bg-red-500"
                              : isSelected
                              ? "border-[#D84315] bg-[#D84315]"
                              : "border-gray-300"
                          }`}
                        >
                          {(isSelected || showCorrect) && (
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </div>
                        <span
                          className={`flex-1 ${
                            showCorrect
                              ? "text-green-900 font-medium"
                              : showIncorrect
                              ? "text-red-900"
                              : isSelected
                              ? "text-gray-900 font-medium"
                              : "text-gray-700"
                          }`}
                        >
                          {option.text}
                        </span>
                        {showCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        )}
                        {showIncorrect && (
                          <X className="w-5 h-5 text-red-600" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {!submitted && (
          <div className="pt-2 sm:pt-4">
            <button
              onClick={onSubmit}
              disabled={!allQuestionsAnswered || !!submitting}
              className={`w-full py-3 sm:py-3.5 px-4 sm:px-6 rounded-lg font-semibold text-sm sm:text-base transition-all ${
                allQuestionsAnswered && !submitting
                  ? "bg-[#D84315] text-white hover:bg-[#BF360C] active:scale-[0.98]"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              {submitting ? "Submitting..." : allQuestionsAnswered ? "Submit Quiz" : "Answer all questions to submit"}
            </button>
          </div>
        )}

        {submitted && (
          <div className="pt-2 sm:pt-4">
            <button
              onClick={() => window.location.reload()}
              className="w-full py-3 sm:py-3.5 px-4 sm:px-6 rounded-lg font-semibold text-sm sm:text-base bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300 transition-all active:scale-[0.98]"
            >
              Retake Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Mobile Course Navigation Component
function MobileCourseNav({
  course,
  currentItem,
  expandedModules,
  expandedLessons,
  toggleModule,
  toggleLesson,
  selectContent,
}: {
  course: Course;
  currentItem: ContentItem | null;
  expandedModules: Set<string>;
  expandedLessons: Set<string>;
  toggleModule: (id: string) => void;
  toggleLesson: (id: string) => void;
  selectContent: (item: ContentItem) => void;
}) {
  return (
    <div className="divide-y divide-gray-200">
      {/* Course-level contents */}
      {course.contents && course.contents.length > 0 && (
        <div>
          <div className="px-4 py-2 bg-gray-50">
            <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Getting Started
            </h3>
          </div>
          {course.contents.map((content) => (
            <button
              key={content.id}
              onClick={() =>
                selectContent({
                  type: "course-content",
                  content,
                  parentTitle: "Course Introduction",
                })
              }
              className={`w-full text-left px-4 py-3 hover:bg-gray-50 active:bg-gray-100 transition-colors flex items-center gap-3 ${
                currentItem?.content.id === content.id
                  ? "bg-orange-50 border-l-4 border-[#D84315]"
                  : ""
              }`}
            >
              {content.contentType === "VIDEO" ? (
                <PlayCircle className="w-5 h-5 text-gray-400 shrink-0" />
              ) : (
                <FileText className="w-5 h-5 text-gray-400 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-gray-900 line-clamp-2">
                  {content.title}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {content.contentType}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Modules */}
      {course.modules?.map((module, moduleIdx) => (
        <div key={module.id}>
          <button
            onClick={() => toggleModule(module.id)}
            className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 active:bg-gray-200 transition-colors flex items-center gap-2"
          >
            {expandedModules.has(module.id) ? (
              <ChevronDown className="w-4 h-4 text-gray-600 shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-600 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-gray-900 line-clamp-1">
                Module {moduleIdx + 1}: {module.title}
              </div>
              {module.progress !== undefined && module.progress !== null && (
                <div className="mt-1 w-full bg-gray-200 rounded-full h-1 overflow-hidden">
                  <div
                    className="bg-green-500 h-1 rounded-full transition-all duration-300"
                    style={{ width: `${module.progress}%` }}
                  />
                </div>
              )}
            </div>
          </button>

          {expandedModules.has(module.id) && (
            <div className="bg-white">
              {/* Module contents */}
              {module.contents?.map((content) => (
                <button
                  key={content.id}
                  onClick={() =>
                    selectContent({
                      type: "module-content",
                      content,
                      parentTitle: module.title,
                      moduleId: module.id,
                    })
                  }
                  className={`w-full text-left px-4 py-3 pl-11 hover:bg-gray-50 active:bg-gray-100 transition-colors flex items-center gap-3 ${
                    currentItem?.content.id === content.id
                      ? "bg-orange-50 border-l-4 border-[#D84315]"
                      : ""
                  }`}
                >
                  {content.contentType === "VIDEO" ? (
                    <PlayCircle className="w-4 h-4 text-gray-400 shrink-0" />
                  ) : (
                    <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900 line-clamp-2">
                      {content.title}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {content.contentType}
                    </div>
                  </div>
                </button>
              ))}

              {/* Lessons */}
              {module.lessons?.map((lesson, lessonIdx) => (
                <div key={lesson.id}>
                  <button
                    onClick={() => toggleLesson(lesson.id)}
                    className="w-full text-left px-4 py-2.5 pl-11 hover:bg-gray-50 active:bg-gray-100 transition-colors flex items-center gap-2"
                  >
                    {expandedLessons.has(lesson.id) ? (
                      <ChevronDown className="w-3 h-3 text-gray-500 shrink-0" />
                    ) : (
                      <ChevronRight className="w-3 h-3 text-gray-500 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-gray-700 line-clamp-1">
                        Lesson {lessonIdx + 1}: {lesson.title}
                      </div>
                      {lesson.progress !== undefined &&
                        lesson.progress !== null && (
                          <div className="mt-1 w-full bg-gray-200 rounded-full h-0.5 overflow-hidden">
                            <div
                              className="bg-blue-500 h-0.5 rounded-full transition-all duration-300"
                              style={{ width: `${lesson.progress}%` }}
                            />
                          </div>
                        )}
                    </div>
                  </button>

                  {expandedLessons.has(lesson.id) && (
                    <div>
                      {/* Lesson contents */}
                      {lesson.contents?.map((content) => (
                        <button
                          key={content.id}
                          onClick={() =>
                            selectContent({
                              type: "lesson-content",
                              content,
                              parentTitle: `${module.title} > ${lesson.title}`,
                              moduleId: module.id,
                              lessonId: lesson.id,
                            })
                          }
                          className={`w-full text-left px-4 py-2.5 pl-20 hover:bg-gray-50 active:bg-gray-100 transition-colors flex items-center gap-2 ${
                            currentItem?.content.id === content.id
                              ? "bg-orange-50 border-l-4 border-[#D84315]"
                              : ""
                          }`}
                        >
                          {content.contentType === "VIDEO" ? (
                            <PlayCircle className="w-4 h-4 text-gray-400 shrink-0" />
                          ) : (
                            <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-gray-900 line-clamp-2">
                              {content.title}
                            </div>
                            <div className="text-xs text-gray-500">
                              {content.contentType}
                            </div>
                          </div>
                        </button>
                      ))}

                      {/* Quizzes */}
                      {lesson.quizzes?.map((quiz) => (
                        <button
                          key={quiz.id}
                          onClick={() =>
                            selectContent({
                              type: "quiz",
                              content: quiz as any,
                              parentTitle: `${module.title} > ${lesson.title}`,
                              moduleId: module.id,
                              lessonId: lesson.id,
                            })
                          }
                          className={`w-full text-left px-4 py-2.5 pl-20 hover:bg-gray-50 active:bg-gray-100 transition-colors flex items-center gap-2 ${
                            currentItem?.content.id === quiz.id
                              ? "bg-orange-50 border-l-4 border-[#D84315]"
                              : ""
                          }`}
                        >
                          <Award className="w-4 h-4 text-yellow-500 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-gray-900 line-clamp-2">
                              {quiz.title}
                            </div>
                            <div className="text-xs text-gray-500">
                              {quiz.questions?.length || 0} questions
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Navigation Buttons Component
function NavigationButtons({
  currentIndex,
  totalItems,
  onNavigate,
  blockNext,
  blockReason,
}: {
  currentIndex: number;
  totalItems: number;
  onNavigate: (direction: "next" | "prev") => void;
  blockNext?: boolean;
  blockReason?: string;
}) {
  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex < totalItems - 1;

  const nextDisabled = !hasNext || !!blockNext;

  if (totalItems <= 1) return null;

  return (
    <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-gray-200">
      <div className="flex items-center justify-between gap-4">
        {/* Previous Button */}
        <button
          onClick={() => onNavigate("prev")}
          disabled={!hasPrevious}
          className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-medium transition-all text-sm sm:text-base ${
            hasPrevious
              ? "bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300"
              : "bg-gray-50 text-gray-400 cursor-not-allowed"
          }`}
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="hidden sm:inline">Previous</span>
          <span className="sm:hidden">Prev</span>
        </button>

        {/* Progress Indicator */}
        <div className="text-center">
          <div className="text-xs sm:text-sm text-gray-500">
            {currentIndex + 1} of {totalItems}
          </div>
          <div className="text-[10px] sm:text-xs text-gray-400 mt-0.5">
            Content items
          </div>
        </div>

        {/* Next Button */}
        <button
          onClick={() => {
            if (nextDisabled) return;
            onNavigate("next");
          }}
          disabled={nextDisabled}
          title={nextDisabled && blockReason ? blockReason : undefined}
          className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-medium transition-all text-sm sm:text-base ${
            nextDisabled
              ? "bg-gray-50 text-gray-400 cursor-not-allowed"
              : "bg-[#D84315] text-white hover:bg-[#BF360C] active:bg-[#A52A14]"
          }`}
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>
    </div>
  );
}
