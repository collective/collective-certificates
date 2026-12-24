import { ADMIN, ADMIN_AUTH, BACKEND_URL, TEST_PREFIX } from './config';

/** An answer of the REST API: its status and its JSON body, when it has one. */
export interface Answer<T = any> {
  status: number;
  body: T;
}

/** A file field as the REST API takes it: base64 data, with its name and type. */
export interface FileValue {
  data: string;
  encoding: 'base64';
  filename: string;
  'content-type': string;
}

/**
 * Calls the REST API of the demo site as the admin user.
 *
 * @param path - the path of the item or service, from the site root
 * @param options - the method, and the JSON body to send
 * @returns the status and the parsed JSON body
 */
export async function api<T = any>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<Answer<T>> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    Authorization: ADMIN_AUTH,
  };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${BACKEND_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : undefined };
}

/** Reads an item, and fails when the backend does not have it. */
export async function getItem<T = any>(path: string): Promise<T> {
  const answer = await api<T>(path);
  if (answer.status !== 200) {
    throw new Error(`GET ${path} answered ${answer.status}`);
  }
  return answer.body as T;
}

/** Creates an item in `parent`, and fails unless the backend answers 201. */
export async function createItem<T = any>(parent: string, body: Record<string, unknown>): Promise<T> {
  const answer = await api<T>(parent, { method: 'POST', body });
  if (answer.status !== 201) {
    throw new Error(`POST ${parent} answered ${answer.status}: ${JSON.stringify(answer.body)}`);
  }
  return answer.body as T;
}

/** Deletes an item. An item that is already gone is not an error. */
export async function deleteItem(path: string): Promise<void> {
  const answer = await api(path, { method: 'DELETE' });
  if (answer.status !== 204 && answer.status !== 404) {
    throw new Error(`DELETE ${path} answered ${answer.status}`);
  }
}

/**
 * Reads a file a field of the backend serves (its `download` URL), as the
 * REST API takes it back in.
 *
 * @param file - the file field as the backend serialises it
 * @returns the file's bytes, base64-encoded, with its name and type
 */
export async function fileValue(file: { download: string; filename: string; 'content-type': string }): Promise<FileValue> {
  const response = await fetch(file.download, { headers: { Authorization: ADMIN_AUTH } });
  if (!response.ok) {
    throw new Error(`GET ${file.download} answered ${response.status}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  return {
    data: bytes.toString('base64'),
    encoding: 'base64',
    filename: file.filename,
    'content-type': file['content-type'],
  };
}

/** The UID of an item. */
export async function uidOf(path: string): Promise<string> {
  const item = await getItem<{ UID: string }>(path);
  return item.UID;
}

/**
 * Creates a throwaway copy of a certificate template, with its background
 * and its images, so that the designer can be opened and changed without
 * touching the demo template.
 *
 * @param source - the path of the template to copy
 * @param name - the name the copy gets, without the test prefix
 * @returns the path of the copy, from the site root
 */
export async function cloneTemplate(source: string, name: string): Promise<string> {
  const template = await getItem<any>(source);
  const id = `${TEST_PREFIX}${name}-${Date.now()}`;
  await createItem('', {
    '@type': 'CertificateTemplate',
    id,
    title: `Acceptance ${name}`,
    description: template.description ?? '',
    blueprint: template.blueprint,
    sample_data: template.sample_data,
    date_format: template.date_format?.token ?? template.date_format,
    background: template.background ? await fileValue(template.background) : undefined,
  });
  const path = `/${id}`;
  try {
    for (const item of template.items ?? []) {
      if (item['@type'] !== 'Image') continue;
      const image = await getItem<any>(item['@id'].replace(BACKEND_URL, ''));
      await createItem(path, {
        '@type': 'Image',
        id: item['@id'].split('/').pop(),
        title: image.title,
        image: await fileValue(image.image),
      });
    }
  } catch (error) {
    // Do not leave a half-built copy behind.
    await deleteItem(path);
    throw error;
  }
  return path;
}

/** The admin account, for the `@login` service the browser login uses. */
export async function loginToken(): Promise<string> {
  const answer = await api<{ token: string }>('/@login', {
    method: 'POST',
    body: ADMIN,
  });
  if (answer.status !== 200) {
    throw new Error(`POST /@login answered ${answer.status}`);
  }
  return answer.body.token;
}
