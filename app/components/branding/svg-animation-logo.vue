<script setup lang="ts">
const keyframes = {
  leftLeg: [
    "M 161 1 H 212 V 157 H 161 V 1 Z",
    "M 161 1 H 212 V 157 H 161 V 1 Z",
    "M 161 1 H 212 V 1 H 161 V 1 Z",
    "M 161 1 H 212 V 1 H 161 V 1 Z",
  ],
  rightLeg: [
    "M 246 1 H 297 V 157 H 246 V 1 Z",
    "M 246 1 H 297 V 157 H 246 V 1 Z",
    "M 246 1 H 297 V 1 H 246 V 1 Z",
    "M 246 1 H 297 V 1 H 246 V 1 Z",
  ],
  seat: [
    "M 119 145 H 340 V 196 H 119 V 145 Z",
    "M 65 145 H 394 V 196 H 65 V 145 Z",
    "M 65 145 H 394 V 196 H 65 V 145 Z",
    "M 158 145 H 301 V 196 H 158 V 145 Z",
  ],
  frame: [
    "M 329 51 H 131 L 63 245 H 0 L 90 0 H 372 L 461 245 H 398 L 329 51 Z",
    "M 329 51 H 131 L 63 245 H 0 L 90 0 H 372 L 461 245 H 398 L 329 51 Z",
    "M 329 51 H 131 L 63 245 H 0 L 90 0 H 372 L 461 245 H 398 L 329 51 Z",
    "M 236 51 H 223 L 155 245 H 92 L 182 0 H 279 L 368 245 H 305 L 236 51 Z",
  ],
}

const easeInOutExpo = "0.87 0 0.13 1"
const duration = "2000ms"
const delay = "0ms"

const getValues = (keyframes: string[]) => {
  return keyframes.join(";")
}

const getEaseSegments = (keyframeCount: number) => {
  const controlPoints = easeInOutExpo.split(" ").map(Number) as [number, number, number, number]
  const stepSize = 1 / (keyframeCount - 1)

  const cubicBezier = (progress: number, p1: number, p2: number) => {
    const inverseProgress = 1 - progress

    return 3 * inverseProgress ** 2 * progress * p1 + 3 * inverseProgress * progress ** 2 * p2 + progress ** 3
  }

  const getParameterForProgress = (targetProgress: number) => {
    if (targetProgress === 0 || targetProgress === 1) return targetProgress

    let lowerBound = 0
    let upperBound = 1

    for (let iteration = 0; iteration < 20; iteration++) {
      const parameter = (lowerBound + upperBound) / 2
      const progress = cubicBezier(parameter, controlPoints[1], controlPoints[3])

      if (progress < targetProgress) lowerBound = parameter
      else upperBound = parameter
    }

    return (lowerBound + upperBound) / 2
  }

  const getCurvePoint = (parameter: number) => ({
    x: cubicBezier(parameter, controlPoints[0], controlPoints[2]),
    y: cubicBezier(parameter, controlPoints[1], controlPoints[3]),
  })
  const getCurveDerivative = (parameter: number, p1: number, p2: number) => {
    const inverseParameter = 1 - parameter

    return 3 * inverseParameter ** 2 * p1
      + 6 * inverseParameter * parameter * (p2 - p1)
      + 3 * parameter ** 2 * (1 - p2)
  }

  const parameters = Array.from({ length: keyframeCount }, (_, index) => {
    return getParameterForProgress(index * stepSize)
  })
  const keyTimes = parameters.map(parameter => getCurvePoint(parameter).x)
  const keySplines: string[] = []
  let startParameter: number | undefined

  for (const endParameter of parameters) {
    if (startParameter === undefined) {
      startParameter = endParameter
      continue
    }

    const parameterRange = endParameter - startParameter
    const start = getCurvePoint(startParameter)
    const end = getCurvePoint(endParameter)
    const width = end.x - start.x
    const height = end.y - start.y
    const startControlPoint = {
      x: start.x + parameterRange * getCurveDerivative(startParameter, controlPoints[0], controlPoints[2]) / 3,
      y: start.y + parameterRange * getCurveDerivative(startParameter, controlPoints[1], controlPoints[3]) / 3,
    }
    const endControlPoint = {
      x: end.x - parameterRange * getCurveDerivative(endParameter, controlPoints[0], controlPoints[2]) / 3,
      y: end.y - parameterRange * getCurveDerivative(endParameter, controlPoints[1], controlPoints[3]) / 3,
    }

    keySplines.push([
      (startControlPoint.x - start.x) / width,
      (startControlPoint.y - start.y) / height,
      (endControlPoint.x - start.x) / width,
      (endControlPoint.y - start.y) / height,
    ].join(" "))
    startParameter = endParameter
  }

  return {
    keySplines: keySplines.join(";"),
    keyTimes: keyTimes.join(";"),
  }
}

const getKeySplines = (keyframes: string[]) => getEaseSegments(keyframes.length).keySplines

const getKeyTimes = (keyframes: string[]) => getEaseSegments(keyframes.length).keyTimes
</script>

<template>
  <svg width="461" height="245" viewBox="0 0 461 245" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M 329 51 H 131 L 63 245 H 0 L 90 0 H 372 L 461 245 H 398 L 329 51 Z" fill="currentColor">
      <animate
        attributeName="d"
        :dur="duration"
        :begin="delay"
        fill="freeze"
        calcMode="spline"

        :values="getValues(keyframes.frame)"
        :keySplines="getKeySplines(keyframes.frame)"
        :keyTimes="getKeyTimes(keyframes.frame)"
      />
    </path>

    <path d="M 119 145 H 340 V 196 H 119 V 145 Z" fill="currentColor">
      <animate
        attributeName="d"
        :dur="duration"
        :begin="delay"
        fill="freeze"
        calcMode="spline"

        :values="getValues(keyframes.seat)"
        :keySplines="getKeySplines(keyframes.seat)"
        :keyTimes="getKeyTimes(keyframes.seat)"
      />
    </path>

    <path d="M 161 1 H 212 V 157 H 161 V 1 Z" fill="currentColor">
      <animate
        attributeName="d"
        :dur="duration"
        :begin="delay"
        fill="freeze"
        calcMode="spline"

        :values="getValues(keyframes.leftLeg)"
        :keySplines="getKeySplines(keyframes.leftLeg)"
        :keyTimes="getKeyTimes(keyframes.leftLeg)"
      />
    </path>

    <path d="M 246 1 H 297 V 157 H 246 V 1 Z" fill="currentColor">
      <animate
        attributeName="d"
        :dur="duration"
        :begin="delay"
        fill="freeze"
        calcMode="spline"

        :values="getValues(keyframes.rightLeg)"
        :keySplines="getKeySplines(keyframes.rightLeg)"
        :keyTimes="getKeyTimes(keyframes.rightLeg)"
      />
    </path>
  </svg>
</template>
