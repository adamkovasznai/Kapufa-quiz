// A visszajelzési e-mail cím futásidőben, a Vercel környezeti változójából (a repó nyilvános, a cím nincs a kódban).
export const dynamic = 'force-dynamic';
export function GET() {
  const mail = (process.env.NEXT_PUBLIC_FEEDBACK_EMAIL || process.env.FEEDBACK_EMAIL || '').trim();
  return Response.json({ mail }, { headers: { 'Cache-Control': 'no-store' } });
}
