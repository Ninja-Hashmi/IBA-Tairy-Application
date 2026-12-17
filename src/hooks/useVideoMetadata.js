import { useEffect, useRef } from 'react'
import { useCourseActions } from '../context/CourseContext'

export default function useVideoMetadata(videoId) {
  const elementRef = useRef(null)
  const { ensureDetails } = useCourseActions()

  useEffect(() => {
    let active = true
    const load = () => {
      if (active) ensureDetails([videoId])
    }

    if (!('IntersectionObserver' in window)) {
      load()
      return () => { active = false }
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect()
        load()
      }
    }, { rootMargin: '400px 0px' })

    if (elementRef.current) observer.observe(elementRef.current)
    return () => {
      active = false
      observer.disconnect()
    }
  }, [ensureDetails, videoId])

  return elementRef
}
