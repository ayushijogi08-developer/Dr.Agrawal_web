import { CATEGORIES } from '../../data/categories'
import { CategoryScreenShell } from '../CategoryScreenShell'

const data = CATEGORIES.cosmetic

export function CosmeticScreen() {
  return (
    <CategoryScreenShell
      id={data.slug}
      chapter={data.chapter}
      title={data.title}
      route={data.route}
      theme={data.theme}
      surfaceClassName={data.surfaceClassName}
      treatments={data.treatments.map((t) => ({
        id: t.id,
        name: t.name,
        description: t.shortDescription,
      }))}
    />
  )
}
