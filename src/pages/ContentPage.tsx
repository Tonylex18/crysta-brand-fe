import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { contentAPI } from './lib/api';
import { useSiteContent } from '../content/context';
import { RichText } from '../content/RichText';
import type { ContentPageData } from '../content/types';

type State = { status: 'loading' } | { status: 'ready'; page: ContentPageData } | { status: 'missing' } | { status: 'error' };

/** Policy and other simple pages from the content manager: /pages/<slug>. */
export default function ContentPageView() {
  const { slug = '' } = useParams();
  const { previewToken } = useSiteContent();
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    contentAPI
      .getPage(slug, previewToken)
      .then((result) => !cancelled && setState(result ? { status: 'ready', page: result.data } : { status: 'missing' }))
      .catch(() => !cancelled && setState({ status: 'error' }));
    return () => {
      cancelled = true;
    };
  }, [slug, previewToken]);

  if (state.status === 'loading') {
    return <div className="mx-auto min-h-[50vh] max-w-3xl px-4 py-16" aria-busy="true" />;
  }

  if (state.status !== 'ready') {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-gray-900">
          {state.status === 'missing' ? "This page isn't available yet" : "This page couldn't be loaded"}
        </h1>
        <p className="mt-3 text-gray-600">
          {state.status === 'missing' ? 'Please check back soon, or contact us if you need this information now.' : 'Please try again in a moment.'}
        </p>
        <Link to="/contact" className="mt-6 inline-block rounded-full bg-[#12108b] px-6 py-3 text-sm font-semibold text-white">
          Contact us
        </Link>
      </div>
    );
  }

  const { page } = state;
  const updated = page.updatedAt ? new Intl.DateTimeFormat('en-NG', { dateStyle: 'long' }).format(new Date(page.updatedAt)) : null;

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-semibold leading-tight text-gray-900">{page.title}</h1>
      {updated && <p className="mt-3 text-sm text-gray-500">Last updated {updated}</p>}
      <RichText html={page.body} className="mt-8 text-gray-700" />
    </article>
  );
}
