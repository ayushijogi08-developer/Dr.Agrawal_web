import { CATEGORIES } from '../../data/categories'
import { CategoryScreenShell } from '../CategoryScreenShell'

const data = CATEGORIES.skin

export function SkinScreen() {
  return (
    <CategoryScreenShell
      id={data.slug}
      chapter={data.chapter}
      title={data.title}
      route={data.route}
      theme={data.theme}
      treatments={data.treatments.map((t) => ({
        id: t.id,
        name: t.name,
        description: t.shortDescription,
      }))}
      splitEight
    />
  )
}
