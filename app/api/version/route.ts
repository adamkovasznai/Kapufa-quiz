// Az éppen élő verzió azonosítója. A kliens ezzel veszi észre, ha régi kód fut nála (pl. napok óta nyitva hagyott app), és újratölt.
export const dynamic = 'force-dynamic';
export function GET() {
  const v = process.env.VERCEL_GIT_COMMIT_SHA || process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA || 'dev';
  return Response.json({ v }, { headers: { 'Cache-Control': 'no-store' } });
}
