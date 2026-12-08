# Data grid 2

- **Widget ID:** `com.mendix.widget.web.datagrid.Datagrid`
- **Type:** PLUGGABLEWIDGET
- **Version:** 2.7.0

## MDL Example

```sql
PLUGGABLEWIDGET 'com.mendix.widget.web.datagrid.Datagrid' widget1 {
  emptyplaceholder slot1 {
    -- widgets for `emptyPlaceholder`
  }
  controlbar slot2 {
    -- widgets for `filtersPlaceholder`
  }
  column item1   -- one entry of `columns`
  filterlist item2   -- one entry of `filterList`
}
```

## Properties

| Property | Type | Required | Default | Values / notes | Group | Description |
|----------|------|----------|---------|----------------|-------|-------------|
| `advanced` | boolean | Yes | false |  | General::General | Enable advanced options |
| `datasource` | datasource | Yes |  | list | General::General | Data source |
| `refreshInterval` | integer | Yes | 0 |  | General::General | Refresh time (in seconds) |
| `itemSelection` | selection | Yes |  |  | General::General | Selection |
| `itemSelectionMethod` | enumeration | Yes | checkbox | `checkbox` \| `rowClick` | General::General | Selection method |
| `showSelectAllToggle` | boolean | Yes | true |  | General::General | Show a checkbox in the grid header to check or uncheck multiple items. |
| `columns` | object | Yes |  | list; 19 sub-properties below | General::Columns | Columns |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `showContentAs` | enumeration | Yes | attribute | `attribute` \| `dynamicText` \| `customContent` |  | Show |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `attribute` | attribute |  |  |  |  | Attribute is required if the column can be sorted or filtered |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `content` | widgets |  |  |  |  | Custom content |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `dynamicText` | textTemplate |  |  |  |  | Dynamic text |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `header` | textTemplate |  |  |  |  | Caption |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `tooltip` | textTemplate |  |  |  |  | Tooltip |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `filter` | widgets |  |  |  |  | Filter |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `filterAssociation` | association |  |  |  |  | Set the reference to enable filtering over association with the Drop-down filter widget. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `filterAssociationOptions` | datasource |  |  | list |  | The options to show in the Drop-down filter widget. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `filterAssociationOptionLabel` | expression |  |  |  |  | Option caption |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `sortable` | boolean | Yes | true |  |  | Can sort |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `resizable` | boolean | Yes | true |  |  | Can resize |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `draggable` | boolean | Yes | true |  |  | Can reorder |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `hidable` | enumeration | Yes | yes | `yes` \| `hidden` \| `no` |  | Can hide |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `width` | enumeration | Yes | autoFill | `autoFill` \| `autoFit` \| `manual` |  | Column width |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `size` | integer | Yes | 1 |  |  | Column size |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `alignment` | enumeration | Yes | left | `left` \| `center` \| `right` |  | Alignment |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `columnClass` | expression |  |  |  |  | Dynamic cell class |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `wrapText` | boolean | Yes | false |  |  | Wrap text |
| `columnsFilterable` | boolean | Yes | true |  | General::Columns | Show column filters |
| `pageSize` | integer | Yes | 20 |  | General::Rows | Page size |
| `pagination` | enumeration | Yes | buttons | `buttons` \| `virtualScrolling` | General::Rows | Pagination |
| `pagingPosition` | enumeration | Yes | bottom | `bottom` \| `top` \| `both` | General::Rows | Position of paging buttons |
| `showEmptyPlaceholder` | enumeration | Yes | none | `none` \| `custom` | General::Rows | Empty list message |
| `emptyPlaceholder` | widgets |  |  |  | General::Rows | Empty placeholder |
| `rowClass` | expression |  |  |  | General::Rows | Dynamic row class |
| `onClick` | action |  |  |  | General::Events | On click action |
| `onSelectionChange` | action |  |  |  | General::Events | On selection change |
| `columnsSortable` | boolean | Yes | true |  | Personalization::Column capabilities | Enable sorting for all columns unless specified otherwise in the column setting |
| `columnsResizable` | boolean | Yes | true |  | Personalization::Column capabilities | Enable resizing for all columns unless specified otherwise in the column setting |
| `columnsDraggable` | boolean | Yes | true |  | Personalization::Column capabilities | Enable reordering for all columns unless specified otherwise in the column setting |
| `columnsHidable` | boolean | Yes | true |  | Personalization::Column capabilities | Enable hiding for all columns unless specified otherwise in the column setting |
| `configurationAttribute` | attribute |  |  | on change → `onConfigurationChange` | Personalization::Configuration | Attribute containing the personalized configuration of the capabilities. This configuration is automatically stored and loaded. The attribute requires Unlimited String. |
| `onConfigurationChange` | action | Yes |  |  | Personalization::Configuration | On change |
| `filterList` | object |  |  | list; 1 sub-properties below | Grid wide filtering::Grid wide filtering | The list of attributes is used by the filter widgets that are placed in the placeholder above the data grid. This enables filtering across multiple attributes or columns instead of limiting to a single column. |
| &nbsp;&nbsp;&nbsp;&nbsp;↳ `filter` | attribute | Yes |  |  |  | Filter attribute |
| `filtersPlaceholder` | widgets |  |  |  | Grid wide filtering::Grid wide filtering | Filters placeholder |
| `filterSectionTitle` | textTemplate |  |  |  | Accessibility::Accessibility | Assistive technology will read this upon reaching a filtering or sorting section. |

## Child Slots (curly-brace blocks)

| MDL keyword | Widget property |
|-------------|----------------|
| `emptyplaceholder` | `emptyPlaceholder` |
| `controlbar` | `filtersPlaceholder` |

## Object Lists (repeating child entries)

### `column` → property `columns`

Item properties:

| Property | Operation |
|----------|-----------|
| `showContentAs` | primitive |
| `attribute` | attribute |
| `dynamicText` | texttemplate |
| `header` | texttemplate |
| `tooltip` | texttemplate |
| `filterAssociation` | association |
| `filterAssociationOptions` | datasource |
| `filterAssociationOptionLabel` | expression |
| `sortable` | primitive |
| `resizable` | primitive |
| `draggable` | primitive |
| `hidable` | primitive |
| `width` | primitive |
| `size` | primitive |
| `alignment` | primitive |
| `columnClass` | expression |
| `wrapText` | primitive |

Item child slots:

| MDL keyword | Widget property |
|-------------|----------------|
| `content` | `content` |
| `filter` | `filter` |

### `filterlist` → property `filterList`

Item properties:

| Property | Operation |
|----------|-----------|
| `filter` | attribute |

---

Regenerated by `mxcli widget docs` and by `refresh catalog`. For the same data live from the `.mpk` — including anything added by a widget upgrade since this file was written — run `mxcli widget describe datagrid -p <app.mpr>`.
