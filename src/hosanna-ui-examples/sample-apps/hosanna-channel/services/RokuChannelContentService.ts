import { AbstractAsyncHandler, command, commandCategory } from '@hs-src/hosanna-ui/async/AbstractAsyncHandler';
import { AsyncCommandState, IAsyncCommand, IAsyncEvent } from '@hs-src/hosanna-ui/async/AsyncApi';
import { getPageMockData, getMoviesLoadMoreMockData, getSearchMockData, getSearchSuggestions } from './hosanna-channel-mock-data';
import type { IHosannaChannelPageData, IHosannaChannelPageDataLoadMore, IHosannaChannelSearchData } from '../hosanna-channel-api';

@commandCategory('HosannaChannel')
export class RokuChannelContentService extends AbstractAsyncHandler {

  @command('LoadPageContent')
  loadPageContent(command: IAsyncCommand<{ pageType: string }>) {
    const pageType = command.args?.pageType ?? 'home';
    const latency = 800 + Math.random() * 700;
    setTimeout(() => {
      try {
        const rows = getPageMockData(pageType);
        const event: IAsyncEvent<IHosannaChannelPageData> = {
          id: command.id,
          data: { rows },
          state: AsyncCommandState.Completed,
        };
        this.complete(event);
      } catch (err) {
        console.error('RokuChannelContentService loadPageContent error:', err);
        this.complete({
          id: command.id,
          data: { rows: [] },
          state: AsyncCommandState.Failed,
        });
      }
    }, latency);
  }

  @command('LoadMoviesMore')
  loadMoviesMore(command: IAsyncCommand<{ offset: number; count: number }>) {
    const offset = command.args?.offset ?? 0;
    const count = command.args?.count ?? 20;
    const latency = 600 + Math.random() * 800;
    setTimeout(() => {
      try {
        const rows = getMoviesLoadMoreMockData(offset, count);
        const event: IAsyncEvent<IHosannaChannelPageDataLoadMore> = {
          id: command.id,
          data: { rows, offset },
          state: AsyncCommandState.Completed,
        };
        this.complete(event);
      } catch (err) {
        console.error('RokuChannelContentService loadMoviesMore error:', err);
        this.complete({
          id: command.id,
          data: { rows: [], offset },
          state: AsyncCommandState.Failed,
        });
      }
    }, latency);
  }

  @command('Search')
  search(command: IAsyncCommand<{ query: string }>) {
    const query = command.args?.query ?? '';
    const latency = 500 + Math.random() * 500;
    setTimeout(() => {
      try {
        const rows = getSearchMockData(query);
        const suggestions = getSearchSuggestions(query);
        const event: IAsyncEvent<IHosannaChannelSearchData> = {
          id: command.id,
          data: { rows, query, suggestions },
          state: AsyncCommandState.Completed,
        };
        this.complete(event);
      } catch (err) {
        console.error('RokuChannelContentService search error:', err);
        const suggestions = getSearchSuggestions(query);
        this.complete({
          id: command.id,
          data: { rows: [], query, suggestions },
          state: AsyncCommandState.Failed,
        });
      }
    }, latency);
  }
}
