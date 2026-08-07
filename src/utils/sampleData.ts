import type { RadarData } from '../types'
import { DEFAULT_BLUE, DEFAULT_RED, createId } from '../themes'
import { createPerson } from './groups'

export function createSampleData(): RadarData {
  const axes = ['进攻', '防守', '机动', '控制', '资源']
  return {
    title: '双人对照',
    axes,
    activeGroupIndex: 0,
    groups: [
      {
        id: createId(),
        name: '分组 1',
        left: createPerson('甲', DEFAULT_BLUE, [86, 62, 78, 55, 70]),
        right: createPerson('乙', DEFAULT_RED, [70, 88, 60, 82, 65]),
      },
    ],
  }
}
