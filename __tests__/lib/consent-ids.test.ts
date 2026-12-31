import fs from 'fs'
import path from 'path'
import { GTM_ID } from '../../src/lib/analytics.config'

// The church's pages load public/ffc-consent.js; the privacy policy reads
// GTM_ID. If the two disagree, the policy describes something the site
// doesn't do.
it('the Tag Manager id on the pages matches the one the privacy policy reads', () => {
  const js = fs.readFileSync(path.join(process.cwd(), 'public/ffc-consent.js'), 'utf8')
  expect(/gtm: '([^']*)'/.exec(js)?.[1]).toBe(GTM_ID)
})
