import { CATEGORIES } from '../../data/categories'
import { CategoryScreenShell } from '../CategoryScreenShell'

const data = CATEGORIES.laser

export function LaserScreen() {
  return (
    <CategoryScreenShell
      id={data.slug}
      chapter={data.chapter}
      title={data.title}
      route={data.route}
      theme={data.theme}
      photoName="laser-chapter"
      treatments={data.treatments.map((t) => ({
        id: t.id,
        name: t.name,
        description: t.shortDescription,
      }))}
    />
  )
}
