# Hosanna UI Idioms And Red Flags

Use this reference while implementing. Repository docs and current public APIs override this preliminary summary.

## Authoritative Reading

- `docs/coding-standards.md`
- `docs/list/README.md`
- `docs/ui/view-fragments.md`
- `docs/ui/view-fragment-constraints.md`
- `docs/ui/collection-view-mixed-cell-style-keys.md`
- `docs/ui/hosanna-styling-overview.md`
- `docs/platform-expressions.md`
- `docs/roku-simulator-design-sizing.md`
- `src/hosanna-list/CollectionViewAPI.ts`
- `src/hosanna-list/CollectionViewSupplementaryView.ts`

In application repositories, also inspect the closest working app screen and its selected `app.config*.json` files.

## Idiomatic Screen Shape

Keep the screen as the owner of its actual collection:

```ts
private readonly dataSource = new ListDataSource();

protected getViews(): ViewStruct<ViewState>[] {
  return [
    CollectionView({
      id: 'resultsCollection',
      dataSource: this.dataSource,
      viewportWidth: this.layout.width,
      viewportHeight: this.layout.height,
      onItemSelected: event => this.onItemSelected(event),
    })
      .isInitialFocus()
      .translation([this.layout.x, this.layout.y]),
  ];
}
```

Adapt source data into rows:

```ts
const row: ICollectionViewDataSourceRow = {
  id: 'results',
  data: { title: 'Results' },
  items,
  settingsKey: 'rows.searchResults',
  selectTriggers: ['app://showScreen:details'],
};
```

Prefer incremental/batched updates:

```ts
dataSource.appendRows(rows);
dataSource.appendItemsToRow('results', moreItems);
dataSource.applyUpdates();
```

## Idiomatic Cell And Header Shape

Define complex visuals as fragments:

```json
{
  "cells": {
    "resultCard": {
      "$supportsDataMap": true,
      "views": {
        "base": [
          {
            "id": "poster",
            "subType": "Poster",
            "uri": "${data.imageUrl}"
          },
          {
            "id": "title",
            "subType": "Label",
            "text": "${data.title}",
            "fontKey": "~theme.fonts.text-bold-24"
          }
        ],
        "normal": {
          "poster": { "opacity": 0.75 }
        },
        "focused": {
          "poster": { "opacity": 1 }
        }
      },
      "_dataMap": {
        "constraints": [
          {
            "viewId": "poster",
            "property": "width",
            "fn": "fillX",
            "args": ["cell", "left", "cell", "right", 0, 0]
          },
          {
            "viewId": "title",
            "property": "y",
            "fn": "pin",
            "args": ["poster", "top", "bottom", 12]
          }
        ]
      }
    }
  },
  "rows": {
    "searchResults": {
      "cellSettingsKey": "cells.resultCard",
      "cellSize": [384, 270],
      "headerSettings": {
        "headerAppearance": "onTop",
        "headerComponent": "headerComponents.sectionTitle",
        "height": 56
      }
    }
  }
}
```

The base `CollectionViewSupplementaryView` already owns, binds, constrains,
positions, and releases a configured header/footer fragment. A custom
supplementary view may implement any required behavior, but must remain efficient
inside its reusable lifecycle. Never host declarative Hosanna views there.
Prefer ViewFragments; if direct SceneGraph nodes are more appropriate, retain or
pool them, avoid repeated construction and redundant writes, and release them
deterministically.

## Responsive Decision Order

1. Reuse the same screen and data model.
2. Put static Roku and simulator differences in the project's established AppConfig variants.
3. Use the injected `deviceLayout` service for viewport/orientation/safe-area metrics.
4. Use an existing UX breakpoint helper if the repository has one.
5. Use `PlatformCapabilities` only for actual host capabilities.

Do not add a new surface resolver during a screen implementation. Use the configured Roku design viewport in both the device app and simulator.

## Red Flags

Reject or redesign code resembling:

```ts
class AppCollectionView extends CollectionView { /* screen composition */ }
```

```ts
function SharedCollectionWrapper({
  upFocusTarget,
  leftFocusTarget,
}: ExternalShellIds) {
  return Group([CollectionView({ /* ... */ })])
    .isInitialFocus()
    .nextFocusMap({ up: upFocusTarget, left: leftFocusTarget });
}
```

```ts
class AppHeader extends CollectionViewSupplementaryView {
  private view = this.instancePool.get(AppDeclarativeHeader);

  renderAt(x: number, y: number): void {
    this.view.setState({ x, y });
    this.view.onMount(this.row.container, 0);
    this.row.container.insertChild(this.view.renderer, 0);
  }
}
```

```ts
protected getViews(): ViewStruct<ViewState>[] {
  const signature = JSON.stringify(this.rows.map(row => ({
    ...row,
    items: row.items.map(item => ({ ...item })),
  })));
  // Guard occurs after all allocations.
}
```

Also flag:

- browser dimensions treated as Roku design dimensions;
- direct `window` viewport checks in shared views;
- focus maps copied to both container and child;
- focus targets naming a shell element from a leaf screen;
- `setState` followed by writes to the same renderer fields;
- custom header/footer classes when a component fragment suffices;
- tests that assert the invalid helper/class is present.

## Incident-Derived Examples

Check callback ownership when a view is reused:

- a generic collection wrapper duplicated focus ownership and produced a self-target;
- focusing content opened the side menu because shell and screen both routed focus;
- a supplementary controller mounted a full declarative `BaseView`, reparented its renderer, and performed redundant state/direct writes;
- tests blessed that class instead of enforcing the no-nested-Hosanna-view and
  efficient-reuse invariants;
- full row/item cloning plus string signatures happened in declarative rendering before the change guard;
- unrelated rigs lost scrolling during a screen migration;
- a broad PR hid regressions across top bar, live, shorts, navigation, and SDK changes.

Treat these as mechanism failures, not merely bugs in one app.
