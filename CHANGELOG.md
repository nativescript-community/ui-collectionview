# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [6.6.3](https://github.com/@nativescript-community/ui-collectionview/compare/v6.6.2...v6.6.3) (2027-01-02)

### Bug Fixes

* **ios:** on Mac Catalyst the list view has no layoutSubviews override, AppKit's KVO made it recurse ([aea2491](https://github.com/@nativescript-community/ui-collectionview/commit/aea2491d65c8f1f9d0903a41c4783ac5c2c688fe)), references [NativeScript/ios#671](https://github.com/NativeScript/ios/issues/671)

## [6.6.2](https://github.com/@nativescript-community/ui-collectionview/compare/v6.6.1...v6.6.2) (2027-01-01)

### Bug Fixes

* **ios:** a list measured after it was loaded, and never laid out, sets itself up ([b8a5e4b](https://github.com/@nativescript-community/ui-collectionview/commit/b8a5e4bff47b0483ca0fe4276a98eafbeb88170e))

## [6.6.1](https://github.com/@nativescript-community/ui-collectionview/compare/v6.6.0...v6.6.1) (2027-01-01)

### Features

* **collectionview:** clipChildren property ([24b09b5](https://github.com/@nativescript-community/ui-collectionview/commit/24b09b5b39f8c0263da9b5ac6878f1e2369be272))

## [6.6.0](https://github.com/@nativescript-community/ui-collectionview/compare/v6.5.0...v6.6.0) (2026-12-31)

### Features

* scrollToIndex before the first layout is kept, initialScrollSnap, layoutReady event ([7cffa01](https://github.com/@nativescript-community/ui-collectionview/commit/7cffa01ded1460d0394b49554726bec09d844445))

### Bug Fixes

* **android:** apply the initial scroll after the layout pass ([827683c](https://github.com/@nativescript-community/ui-collectionview/commit/827683c40ce4b2812b2813ad9e80bc2f708fd635))
* layoutReady follows a list emptied in place, ignore a callback after dispose, numeric snap strings, SnapPosition.START typing ([218f85c](https://github.com/@nativescript-community/ui-collectionview/commit/218f85c21f68b8962c02959695fbcb2509872069))

## [6.5.0](https://github.com/@nativescript-community/ui-collectionview/compare/v6.4.1...v6.5.0) (2026-12-19)

### Features

* initialScrollIndex, a list at its start keeps it, reliable cell resize on iOS ([8e8c4fc](https://github.com/@nativescript-community/ui-collectionview/commit/8e8c4fc9552bee5eda38613859fccf6f093df45c))

### Bug Fixes

* **android:** exact instant scroll to the start of an item ([cd4ee63](https://github.com/@nativescript-community/ui-collectionview/commit/cd4ee6365464e479ea89be1e64470549d460dbb5))

## [6.4.1](https://github.com/@nativescript-community/ui-collectionview/compare/v6.4.0...v6.4.1) (2026-12-17)

### Features

* **svelte5:** type the collectionview events and declare the missing ones ([0847456](https://github.com/@nativescript-community/ui-collectionview/commit/0847456d4ca5a8ef502418c5c9ae6e84e5b581ed))

## [6.4.0](https://github.com/@nativescript-community/ui-collectionview/compare/v6.3.0...v6.4.0) (2026-12-17)

### Features

* **svelte5:** make `swipemenu/svelte5` the single entry for Svelte 5 apps ([cc05182](https://github.com/@nativescript-community/ui-collectionview/commit/cc051824905096618381e0ddf25ed3c1bbe50f83))
* **svelte5:** type the swipemenu element attributes from `SwipeMenuProperties` ([488cfbc](https://github.com/@nativescript-community/ui-collectionview/commit/488cfbc2aea36c8dca0687a6e57fadd6dcdab223))

## [6.3.0](https://github.com/@nativescript-community/ui-collectionview/compare/v6.2.2...v6.3.0) (2026-12-17)

### Features

* **svelte5:** add a typed CollectionView component with snippet templates ([180cb67](https://github.com/@nativescript-community/ui-collectionview/commit/180cb672314bc23d37d4e674f58c9437b3884fbc))
* **svelte5:** build the collectionview JSX attributes from `CollectionViewProperties` ([18eb130](https://github.com/@nativescript-community/ui-collectionview/commit/18eb13029dd7f57e191e2b99b23f3c5f46fcce10))

## [6.2.2](https://github.com/@nativescript-community/ui-collectionview/compare/v6.2.1...v6.2.2) (2026-12-03)

### Bug Fixes

* **ios:** disable the built-in drag reorder on Mac Catalyst ([78a2a08](https://github.com/@nativescript-community/ui-collectionview/commit/78a2a08d8d12efec5fb083524524a553cd30cd26))

## [6.2.1](https://github.com/@nativescript-community/ui-collectionview/compare/v6.2.0...v6.2.1) (2026-12-01)

### Bug Fixes

* **ios:** don't reload visible cells on every onLoaded ([418b630](https://github.com/@nativescript-community/ui-collectionview/commit/418b6305c9918ce9a1f73aa8c219d47039eed16e))

## [6.2.0](https://github.com/@nativescript-community/ui-collectionview/compare/v6.1.3...v6.2.0) (2026-11-26)

### Features

* **svelte:** add a Svelte 5 binding in svelte5/ ([33e9ac7](https://github.com/@nativescript-community/ui-collectionview/commit/33e9ac7f7a06aafc1f3da3ebcb3fb80942cd3521))

### Bug Fixes

* **svelte:** build the svelte5/ binding against svelte-native 5 ([883d572](https://github.com/@nativescript-community/ui-collectionview/commit/883d57202e3b2ac73cee7198d0f1a04f62296296)), references [#125](https://github.com/@nativescript-community/ui-collectionview/issues/125)

## [6.1.3](https://github.com/@nativescript-community/ui-collectionview/compare/v6.1.2...v6.1.3) (2026-11-16)

### Bug Fixes

* **ios:** lay out cell content after a css change in another row ([f75a97f](https://github.com/@nativescript-community/ui-collectionview/commit/f75a97f3727b6e1daafa3e69ef6037df2f73a2c6))

## [6.1.2](https://github.com/@nativescript-community/ui-collectionview/compare/v6.1.1...v6.1.2) (2026-11-15)

### Bug Fixes

* **ui-collectionview:** ios regression fix for items not being layed out correctly ([3ab7db4](https://github.com/@nativescript-community/ui-collectionview/commit/3ab7db44715ab23b2a384c6f7245aa23cf4044df))

## [6.1.1](https://github.com/@nativescript-community/ui-collectionview/compare/v6.1.0...v6.1.1) (2026-11-14)

### Bug Fixes

* **ios:** skip the cell layout update of a cell whose item was cleared by a reload ([2b07da9](https://github.com/@nativescript-community/ui-collectionview/commit/2b07da962a4409319affdf81eb6a621325d48697))

## [6.1.0](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.38...v6.1.0) (2026-11-06)

### Features

* add SnapPosition.CENTER and honor snap in non-animated scrollToIndex ([b1e7e74](https://github.com/@nativescript-community/ui-collectionview/commit/b1e7e74310b01c43ed444c00df649815fcfff514))

## [6.0.38](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.37...v6.0.38) (2026-11-06)

### Bug Fixes

* **android:** send scroll, start and end events for layout-driven and instant scrolls ([0c806d6](https://github.com/@nativescript-community/ui-collectionview/commit/0c806d64532d1101bdd3d146e8f308092f0a9993))

## [6.0.37](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.36...v6.0.37) (2026-11-06)

### Bug Fixes

* **android:** send scroll events for programmatic smooth scrolls ([5740087](https://github.com/@nativescript-community/ui-collectionview/commit/5740087161dc07f8a3c9c9f060ee7fd7c0413b5a))

## [6.0.36](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.35...v6.0.36) (2026-11-05)

### Bug Fixes

* **android:** don't hold the collectionview strongly from listeners given to native code ([33df486](https://github.com/@nativescript-community/ui-collectionview/commit/33df486271ecae88f397a3048b3bd948b0f9a3bf))

## [6.0.35](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.34...v6.0.35) (2026-10-30)

### Features

* **ios:** add animateItemUpdate to redraw an updated item without cross-fade ([d28005f](https://github.com/@nativescript-community/ui-collectionview/commit/d28005f019211ad0c7f07097e9faaf5055d77258))

### Bug Fixes

* **ios:** do not center a lone cell when the row height is not fixed ([b45f36b](https://github.com/@nativescript-community/ui-collectionview/commit/b45f36bf5d6180e20069f16a953e19c97a9a163a))
* **ios:** lay out the cells of itemOverlap from their shifted position ([b6ca12d](https://github.com/@nativescript-community/ui-collectionview/commit/b6ca12d7fd59b523ec79dce8adc3b4d4b44aef1c))

## [6.0.34](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.33...v6.0.34) (2026-10-29)

### Bug Fixes

* **svelte:** do not leave cell views suspended after updating a recycled cell ([f897088](https://github.com/@nativescript-community/ui-collectionview/commit/f89708820c1bfc06ac257001324a6972286d6e43))

## [6.0.33](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.32...v6.0.33) (2026-10-25)

### Bug Fixes

* **ios:** bind the cell performLayout hook, not the inPerformLayout flag ([c5ae98d](https://github.com/@nativescript-community/ui-collectionview/commit/c5ae98da527e10dc8f9bd55088a5f673988a3aba))

## [6.0.32](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.31...v6.0.32) (2026-10-25)

### Bug Fixes

* **ios:** measure and lay out cell content after a layout request ([91e6ad1](https://github.com/@nativescript-community/ui-collectionview/commit/91e6ad115c05234eb209e392e536726b2b5d02f7))

## [6.0.31](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.30...v6.0.31) (2026-10-19)

### Features

* **ios:** wheelScroll auto mode and click+drag scrolling on Mac Catalyst ([2ed2712](https://github.com/@nativescript-community/ui-collectionview/commit/2ed27128bc309d2cedf03e6d9081c4b00d202174))

## [6.0.30](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.29...v6.0.30) (2026-10-19)

### Bug Fixes

* **svelte:** measure recycled cells again after updating them ([089640e](https://github.com/@nativescript-community/ui-collectionview/commit/089640e8010688d33f8f439f7dac2aef90e490b7))

## [6.0.29](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.28...v6.0.29) (2026-09-27)

### Features

* **ios:** scroll horizontal collectionview with mouse wheel on Mac Catalyst ([9d5775f](https://github.com/@nativescript-community/ui-collectionview/commit/9d5775f2c76b689a833270bd723bd4e495b2549c))

## [6.0.28](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.27...v6.0.28) (2026-09-20)

### Bug Fixes

* **vue3:** refresh on in-place array mutations ([00d56e3](https://github.com/@nativescript-community/ui-collectionview/commit/00d56e38f6e21760b394c53ec97fb345a1fdf60e))

## [6.0.27](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.26...v6.0.27) (2026-09-14)

### Bug Fixes

* **android:** do not refresh while the RecyclerView computes its layout ([44c9989](https://github.com/@nativescript-community/ui-collectionview/commit/44c99890959dc7691817a3edd77d60562842d4ed))

## [6.0.26](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.25...v6.0.26) (2026-09-10)

### Bug Fixes

* **ios:** only allow drag reorder when reordering is enabled ([806fef2](https://github.com/@nativescript-community/ui-collectionview/commit/806fef20ecce6be6374d32bd966cc066f956f18c))

## [6.0.25](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.24...v6.0.25) (2026-06-20)

### Bug Fixes

* **ui-collectionview:** Remove view holder from binded cache in case of recycle ([2897d76](https://github.com/@nativescript-community/ui-collectionview/commit/2897d76689ab79ac092423fb056b2b9db379c0d2))

## [6.0.24](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.23...v6.0.24) (2026-06-04)

### Bug Fixes

* **ui-collectionview:** Added missing template key lowercase formatting ([8c6e49d](https://github.com/@nativescript-community/ui-collectionview/commit/8c6e49d303a9dc9fb4dfdecd343bc87d5499ff59))

## [6.0.23](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.22...v6.0.23) (2026-06-04)

### Bug Fixes

* check for cell truthy value ([25a5e04](https://github.com/@nativescript-community/ui-collectionview/commit/25a5e04cc5b588e0fe1d3cf5249d5914c1e8715f))
* **ui-collectionview:** New cell views are not added to measuring cache ([eb445cb](https://github.com/@nativescript-community/ui-collectionview/commit/eb445cb345bb2a976943b7ed7f02838ea3b6ec46))

## [6.0.22](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.21...v6.0.22) (2026-06-03)

### Bug Fixes

* **ui-collectionview:** android fix for collectionview touch event ([15fd3c1](https://github.com/@nativescript-community/ui-collectionview/commit/15fd3c171d45cae4475874e465a4fab703f6103e))

## [6.0.21](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.20...v6.0.21) (2026-06-01)

### Bug Fixes

* **ui-collectionview:** android for when updating item while in layout ([c7583f5](https://github.com/@nativescript-community/ui-collectionview/commit/c7583f58994f83c55dc4bb304dac1789ce39b3fc))

## [6.0.20](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.19...v6.0.20) (2026-04-30)

### Bug Fixes

* **ui-collectionview:** ios prevent errors while dynamically updating list items ([31e596a](https://github.com/@nativescript-community/ui-collectionview/commit/31e596ac2d507a30e83ef5b0eb06822e4baeb9af))

## [6.0.19](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.18...v6.0.19) (2026-03-30)

### Bug Fixes

* **android:** swap width/height spanSize multiplication in onBindViewHolder ([d0c55a8](https://github.com/@nativescript-community/ui-collectionview/commit/d0c55a8145f73198c49f1402880512c020a943d5))

## [6.0.18](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.17...v6.0.18) (2026-03-24)

### Bug Fixes

* **collectionview:** ios fix for when the collectionview update while the view is not loaded ([afb8086](https://github.com/@nativescript-community/ui-collectionview/commit/afb80865ae0845b0a3381d58b9f760defa45b2de))
* **ios:** guard against detached view in _removeContainer ([9451ac5](https://github.com/@nativescript-community/ui-collectionview/commit/9451ac5e8fe80ac87b4ca98a513fb24555ad198f))

## [6.0.17](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.16...v6.0.17) (2026-03-05)

### Bug Fixes

* **ui-collectionview:** ios fix for image not getting layed out after remote loading ([ebfd0cb](https://github.com/@nativescript-community/ui-collectionview/commit/ebfd0cb644264a6f92f6df501a163b6cb6a8253d))

## [6.0.16](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.15...v6.0.16) (2026-02-11)

### Bug Fixes

* **collectionview:** SnapPosition.START fix on android ([13a0e5f](https://github.com/@nativescript-community/ui-collectionview/commit/13a0e5f4422e288e228ecbcf1c25ada73d90eda8))

## [6.0.15](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.14...v6.0.15) (2026-02-06)

### Bug Fixes

* **collectionview:** android fix where the 'touch' events would not get up/down ([74dcbfd](https://github.com/@nativescript-community/ui-collectionview/commit/74dcbfd4a94787fa01b99ca8a4f2690b082bf006))

## [6.0.14](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.13...v6.0.14) (2025-12-03)

### Bug Fixes

* new `allowCssPropagation` property (false by default) ([4ae97fa](https://github.com/@nativescript-community/ui-collectionview/commit/4ae97fa3a8be0c9d72e7de51d84f2b7adcbc5380))
* **ui-collectionview:** Ensure cell view binding context during loaded event ([63dfb92](https://github.com/@nativescript-community/ui-collectionview/commit/63dfb92475ef98a6ac738d35088fbda40ca1bbb7))

## [6.0.13](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.12...v6.0.13) (2025-10-10)

### Bug Fixes

* **ios:** another crash while long pressing to reorder ([57d8ad4](https://github.com/@nativescript-community/ui-collectionview/commit/57d8ad4fabe1e9c34c8a3cbb1fc224ffa6b8ecb8))

## [6.0.12](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.11...v6.0.12) (2025-10-09)

**Note:** Version bump only for package ui-collectionview

## [6.0.11](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.10...v6.0.11) (2025-10-07)

### Bug Fixes

* vue3 build fix ([b2287cf](https://github.com/@nativescript-community/ui-collectionview/commit/b2287cf70870706d8a58e3d38e1a5bee78be24e9))

## [6.0.10](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.9...v6.0.10) (2025-10-04)

### Bug Fixes

* **ios:** prevent performLayout to redraw items during refreshVisibleItems or refreh ([01e15fe](https://github.com/@nativescript-community/ui-collectionview/commit/01e15fef027bb1a92bfa6eec482ab9065c0a8482))

## [6.0.9](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.8...v6.0.9) (2025-10-03)

### Bug Fixes

* **collectionview:** iOS fix to prevent error when itemTemplateSelector ([ab838b6](https://github.com/@nativescript-community/ui-collectionview/commit/ab838b65ca61eb75eaf59947b89814bd5200b0f6))

## [6.0.8](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.7...v6.0.8) (2025-10-02)

### Bug Fixes

* **ios:** crash when reorder long press on collectionview location without cell ([d59fec1](https://github.com/@nativescript-community/ui-collectionview/commit/d59fec149ee06c55f0b33164510208199109e1c3))

## [6.0.7](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.5...v6.0.7) (2025-09-30)

### Bug Fixes

* **ios:** edge case crash on collection view refresh ([be26e36](https://github.com/@nativescript-community/ui-collectionview/commit/be26e3640cdaf6aaa3a56933e1abeadf19a44231))

## [6.0.5](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.4...v6.0.5) (2025-09-08)

### Bug Fixes

* **android:** `refreshVisibleItems` not always working ([ae13b93](https://github.com/@nativescript-community/ui-collectionview/commit/ae13b93376f555237250e07f4b404b8ed05f41f6))
* **collectionview:** ios: try to prevent error `refreshVisibleItems` when no visible items ([87f3fd3](https://github.com/@nativescript-community/ui-collectionview/commit/87f3fd32f057254360dfc6a97b183f96ac84ee39))

## [6.0.4](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.3...v6.0.4) (2024-12-19)

### Bug Fixes

* **collectionview:** ios fix for cells not resizing after system font change ([d8a2699](https://github.com/@nativescript-community/ui-collectionview/commit/d8a2699c1653204897670eb04c83ed43b56fa4e5))
* **collectionview:** ios fix in some extreme cases ([40328ae](https://github.com/@nativescript-community/ui-collectionview/commit/40328aeb85e7f4b0df69c1eb59c9c419b8017eb0))

## [6.0.3](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.2...v6.0.3) (2024-12-13)

**Note:** Version bump only for package ui-collectionview

## [6.0.2](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.1...v6.0.2) (2024-11-25)

### Features

* **collectionview:** ios `autoSize` property to say the collectionview should auto size itself. Use only when really needed ([b5a92ed](https://github.com/@nativescript-community/ui-collectionview/commit/b5a92ed6db91edad8b23bfbba1c4532917945581))

## [6.0.1](https://github.com/@nativescript-community/ui-collectionview/compare/v6.0.0...v6.0.1) (2024-11-08)

### Bug Fixes

* **ios:** itemOverlap zIndex fix ([289f1b9](https://github.com/@nativescript-community/ui-collectionview/commit/289f1b9326de9906c76142b20ad379513e1dc509))
* **laignedflowlayout:** ios support for itemOverlap ([a6ddfa8](https://github.com/@nativescript-community/ui-collectionview/commit/a6ddfa8ff37728eec04e4f157acf874e4298cb5a))

## [6.0.0](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.46...v6.0.0) (2024-11-07)

### ⚠ BREAKING CHANGES

* `itemOverlap` is now a function returning [top,right,bottom,left]. So you need to change your code. This allows per item overlap.

### Bug Fixes

* `itemOverlap` is now a function returning [top,right,bottom,left] ([2a17115](https://github.com/@nativescript-community/ui-collectionview/commit/2a17115a7117e74f2573c1dce6138102c8745daa))

## [5.3.46](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.45...v5.3.46) (2024-10-25)

### Features

* add findLastVisibleItemIndex to android and ios and fix sort NSIndexPath in findFirstVisibleItemIndex for ios ([ce71bfa](https://github.com/@nativescript-community/ui-collectionview/commit/ce71bfa18158ebf05c196a315f03cdcf4841b9c3))

### Bug Fixes

* check prop ([eb536db](https://github.com/@nativescript-community/ui-collectionview/commit/eb536db09e7978a7aa8b647c340276b0b1e6e3fe))

## [5.3.45](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.44...v5.3.45) (2024-10-21)

### Bug Fixes

* **collectionview:** ios fix for canvas not redrawing ([12b0b55](https://github.com/@nativescript-community/ui-collectionview/commit/12b0b55e9c177bd4ab92ad58076f3985de0c8c9d))

## [5.3.44](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.43...v5.3.44) (2024-10-21)

### Features

* **ios:** new`estimatedItemSize` property to disable `estimatedItemSize` on the UICollectionView. This can fix wrong layout of items when NOT using `rowHeight` and using `spanSize` ([35e5839](https://github.com/@nativescript-community/ui-collectionview/commit/35e5839e02cba9f57c2d1132824ddbe1c78ed519))

### Bug Fixes

* **ios:** `findFirstVisibleItemIndex` fix ([16ecba1](https://github.com/@nativescript-community/ui-collectionview/commit/16ecba18cabbc0b9e6919db26d4e363cace3ef90))

## [5.3.43](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.42...v5.3.43) (2024-10-07)

### Bug Fixes

* **ios:** prevent error on observableArray item update ([0f75191](https://github.com/@nativescript-community/ui-collectionview/commit/0f751913c782c892f0e91a324c358c159294f87b))

## [5.3.42](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.41...v5.3.42) (2024-10-04)

### Bug Fixes

* **ios:** prevent error while modifying ObservableArray while collectionview is in a non presented controller ([521d105](https://github.com/@nativescript-community/ui-collectionview/commit/521d1055b7d55df279ecd98fa4f6880453071054))

## [5.3.41](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.40...v5.3.41) (2024-09-30)

### Bug Fixes

* vue3 childs not passed appContext ([5011662](https://github.com/@nativescript-community/ui-collectionview/commit/5011662b35f9b28f98fd52d532d39f2f226ec275))

## [5.3.40](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.39...v5.3.40) (2024-08-22)

### Bug Fixes

* **vue3:**  itemTemplateSelector don't select correct template in recycling ([410ef74](https://github.com/@nativescript-community/ui-collectionview/commit/410ef74a942dbec299984b7d5d2e4c97456aacdf))

## [5.3.39](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.38...v5.3.39) (2024-06-18)

### Features

* new `findFirstVisibleItemIndex` method ([76db3c8](https://github.com/@nativescript-community/ui-collectionview/commit/76db3c81e8522f9dcfcc3724c1789144450e1544))

## [5.3.38](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.37...v5.3.38) (2024-06-17)

### Bug Fixes

* **collectionview:** ios missing part for working `itemOverlap` ([3bdf1a7](https://github.com/@nativescript-community/ui-collectionview/commit/3bdf1a797105b3fcff369df48bfa6ef80623bab1))

## [5.3.37](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.36...v5.3.37) (2024-06-17)

### Bug Fixes

* **collectionview:** ios fix for getViewForItemAtIndex when not loaded ([9f27041](https://github.com/@nativescript-community/ui-collectionview/commit/9f2704143bb8d05a371dc5cf3480ae06f026f486))

## [5.3.36](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.35...v5.3.36) (2024-06-17)

### Bug Fixes

* **ios:** working `itemOverlap` ([f5d9aa7](https://github.com/@nativescript-community/ui-collectionview/commit/f5d9aa79d2a6f5f7e5f9823a85e22e0f85d6aaa4))

## [5.3.35](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.34...v5.3.35) (2024-06-14)

### Bug Fixes

* **collectionview:** ios prevent endless performLayout ([530588b](https://github.com/@nativescript-community/ui-collectionview/commit/530588b41c69b40aa55d4c70860f10c0907de6d1))

## [5.3.34](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.33...v5.3.34) (2024-05-24)

### Bug Fixes

* **android:** prevent possible errors on view unload ([7d39d03](https://github.com/@nativescript-community/ui-collectionview/commit/7d39d038807e1db998aab4410c51b5cacc498e24))

## [5.3.33](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.32...v5.3.33) (2024-05-23)

**Note:** Version bump only for package ui-collectionview

## [5.3.32](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.31...v5.3.32) (2024-05-15)

### Bug Fixes

* **ios:** correctly redraw Canvas on cell reuse ([2bc32da](https://github.com/@nativescript-community/ui-collectionview/commit/2bc32daa3e974c01e27435f2f16a51b7eb125200))

## [5.3.31](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.30...v5.3.31) (2024-04-29)

**Note:** Version bump only for package ui-collectionview

## [5.3.30](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.29...v5.3.30) (2024-04-02)

**Note:** Version bump only for package ui-collectionview

## [5.3.29](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.28...v5.3.29) (2024-03-22)

### Bug Fixes

* **ios:** reordering fix ([93d5189](https://github.com/@nativescript-community/ui-collectionview/commit/93d5189f13c779deecf805cddaf2c5c007232a82))

## [5.3.28](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.27...v5.3.28) (2024-03-22)

### Bug Fixes

* **ios:** `eachChildAsync` not working ([96e8e4b](https://github.com/@nativescript-community/ui-collectionview/commit/96e8e4bf70f24db70e277d6b22bf588eb442cde4))

## [5.3.27](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.26...v5.3.27) (2024-03-18)

### Bug Fixes

* **ios:** prevent crash on scrollToIndex ([27d82a7](https://github.com/@nativescript-community/ui-collectionview/commit/27d82a7e3bccf08609ba509c084f018e574f30a0))

## [5.3.26](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.25...v5.3.26) (2024-03-06)

### Bug Fixes

* **ios:** reorder works with dinamic size cells ([74e8915](https://github.com/@nativescript-community/ui-collectionview/commit/74e891509f4e97e55dbe54e8ce7eaf9fa79b2447))

## [5.3.25](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.24...v5.3.25) (2024-03-04)

### Bug Fixes

* reorder allow to disable reording to certain positions (using `itemReorderCheck` event) ([729e725](https://github.com/@nativescript-community/ui-collectionview/commit/729e725820d09a7bb5e95e005d6f09a71181c4cd))

## [5.3.24](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.23...v5.3.24) (2024-03-01)

### Bug Fixes

* **ios:** `autoReloadItemOnLayout` handle more cases ([630f022](https://github.com/@nativescript-community/ui-collectionview/commit/630f022a779b459f9ca04239efdfc925ab6a13d0))

## [5.3.23](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.22...v5.3.23) (2024-03-01)

### Bug Fixes

* **collectionview,ios:** fix `autoReloadItemOnLayout` which could trigger a lot of unneeded layouts ([a393173](https://github.com/@nativescript-community/ui-collectionview/commit/a393173825c59455ae149c886092d92673f2ee10))

## [5.3.22](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.21...v5.3.22) (2024-02-21)

### Bug Fixes

* **android:** `scrollSize` unit fix ([e2b2e90](https://github.com/@nativescript-community/ui-collectionview/commit/e2b2e90f39fc90708e158da136373a6551b48cb6))

## [5.3.21](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.20...v5.3.21) (2024-02-21)

### Bug Fixes

* `scrollSize` for `scroll` events ([fb62ab5](https://github.com/@nativescript-community/ui-collectionview/commit/fb62ab586b496e9b94a7f511d1a7c44af1f987b5))

## [5.3.20](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.19...v5.3.20) (2024-02-13)

### Bug Fixes

* **swipemenu:** prevent errors in `closeCurrentMenu` ([2615de2](https://github.com/@nativescript-community/ui-collectionview/commit/2615de29a96c5d803a10e7f0655a4e7de62c36ca))

## [5.3.19](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.18...v5.3.19) (2024-02-13)

### Bug Fixes

* **ios:** prevent crash on ObservableArray change while the CollectionView is not “visible” ([188d8e1](https://github.com/@nativescript-community/ui-collectionview/commit/188d8e1d31fdeaf85a1db97e01c58307e1d0de90))

## [5.3.18](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.17...v5.3.18) (2024-02-06)

**Note:** Version bump only for package ui-collectionview

## [5.3.17](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.16...v5.3.17) (2024-02-06)

**Note:** Version bump only for package ui-collectionview

## [5.3.16](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.15...v5.3.16) (2024-02-06)

### Bug Fixes

* **ios:** ensure we refresh visible items ([8b39db9](https://github.com/@nativescript-community/ui-collectionview/commit/8b39db9ed9e91752302a36068ccdcf9471189bb5))

## [5.3.15](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.14...v5.3.15) (2024-01-17)

### Bug Fixes

* **swipemenu:** ios broken after latest gesturehandler release ([cb11edc](https://github.com/@nativescript-community/ui-collectionview/commit/cb11edced38e897b784876d8ba16c31c171979bd))

## [5.3.14](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.13...v5.3.14) (2024-01-16)

### Bug Fixes

* **collectionview:** ios regression after last version ([481ea3c](https://github.com/@nativescript-community/ui-collectionview/commit/481ea3cbdcf49ae34d8ee8bc83bc63270d0ea93d))

## [5.3.13](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.12...v5.3.13) (2024-01-15)

### Bug Fixes

* **ui-collectionview:** iOS fix when changing rowHeight/colWidth dynamically ([d643e6a](https://github.com/@nativescript-community/ui-collectionview/commit/d643e6a16cc33b5c7077102bba5ec456ddaa397e))

## [5.3.12](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.11...v5.3.12) (2024-01-14)

### Bug Fixes

* prevent requestLayout in Akylas fork while updating cell in svelte ([4a1239b](https://github.com/@nativescript-community/ui-collectionview/commit/4a1239b5160f2b60e802c099a1fca301e9ff5014))

## [5.3.11](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.10...v5.3.11) (2023-12-08)

### Bug Fixes

* notify of disposing on `disposeNativeView` so that flavours can destroy their instances ([98bf75e](https://github.com/@nativescript-community/ui-collectionview/commit/98bf75e9db15ba0c4e30431f828917b8b2c52a98))

## [5.3.10](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.9...v5.3.10) (2023-12-06)

### Bug Fixes

* **collectionview:** `itemOverlap` fixes ([a473aa9](https://github.com/@nativescript-community/ui-collectionview/commit/a473aa96e5fcc5529081bfc1048141f672a223a2))
* **collectionview:** bring back `displayItem` event ([0c73f3c](https://github.com/@nativescript-community/ui-collectionview/commit/0c73f3c85c0435641b931330b718dc19b4a259ed))
* **collectionview:** native api usage fix ([d0e544b](https://github.com/@nativescript-community/ui-collectionview/commit/d0e544bf2f651213f1a3c6a30cabe0cc48a0c2ca))
* **swipemenu:** `swipeMenuId` on the collectionView to allow the swipeMenu to not be the root child of the template ([ab4addb](https://github.com/@nativescript-community/ui-collectionview/commit/ab4addb0bbac8be0de0b0cd53aa209e8d4085e12))

## [5.3.9](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.8...v5.3.9) (2023-11-30)

**Note:** Version bump only for package ui-collectionview

## [5.3.8](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.7...v5.3.8) (2023-11-27)

### Bug Fixes

* **ios:** prevent edge case error in onLayout (native view disposed) ([c927520](https://github.com/@nativescript-community/ui-collectionview/commit/c927520fc3bca7fcd89e0621617ef3999365964f))

## [5.3.7](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.6...v5.3.7) (2023-11-24)

### Features

* `eachChildAsync` method ([f67e604](https://github.com/@nativescript-community/ui-collectionview/commit/f67e604466cdbede83bbf1ea52fe3bd85efa0d2d))

## [5.3.6](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.5...v5.3.6) (2023-11-22)

### Bug Fixes

* **ios:** correctly measure and layout cell when changed (using `autoReloadItemOnLayout`) ([0d71f8f](https://github.com/@nativescript-community/ui-collectionview/commit/0d71f8f3ad4804ea40a4797b023432d2652ead3c))

## [5.3.5](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.4...v5.3.5) (2023-11-20)

### Bug Fixes

* **android:** reduce the number of refresh calls a collectionview goes through on start ([c5f55ff](https://github.com/@nativescript-community/ui-collectionview/commit/c5f55ff6bab1e3e26f3a343c9429cb60740a4ea2))
* **android:** try to prevent unecessary requestLayout ([3457cc1](https://github.com/@nativescript-community/ui-collectionview/commit/3457cc18a6ec8b42ea6287aebcd15206acdec79e))

## [5.3.4](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.3...v5.3.4) (2023-11-05)

### Bug Fixes

* **ios:** revert breaking change with reordering ([9174def](https://github.com/@nativescript-community/ui-collectionview/commit/9174def98bf45ddd104fc97b1a649a4e454160e5))

## [5.3.3](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.2...v5.3.3) (2023-11-02)

### Bug Fixes

* **ios:** allow overlap ([e1b3fb1](https://github.com/@nativescript-community/ui-collectionview/commit/e1b3fb1de5733964024afccdc315f5d5c8918bcb))
* **ios:** correctly measure when no rowHeight in horizontal or no colWidth in vertical ([20c86db](https://github.com/@nativescript-community/ui-collectionview/commit/20c86db5d2db94af91d49844d58d6f489fea50ef))

## [5.3.2](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.1...v5.3.2) (2023-10-20)

### Bug Fixes

* **android:** disable update animation ([ed97594](https://github.com/@nativescript-community/ui-collectionview/commit/ed97594ed6238bcb0da26a9102b024780d454cde))
* **android:** ignore recycled holders in `eachChild` calls ([996bee4](https://github.com/@nativescript-community/ui-collectionview/commit/996bee4fd73510ad17db239aeb6cd02b8725f34d))

## [5.3.1](https://github.com/@nativescript-community/ui-collectionview/compare/v5.3.0...v5.3.1) (2023-10-18)

**Note:** Version bump only for package ui-collectionview

# [5.3.0](https://github.com/@nativescript-community/ui-collectionview/compare/v5.2.0...v5.3.0) (2023-10-18)

### Bug Fixes

* a bunch of fixes to make collectionview faster ([cc550d7](https://github.com/@nativescript-community/ui-collectionview/commit/cc550d74626dfe58ff6c593cfc89b3c189771ded))
* **android:** regression fixes ([fda4f74](https://github.com/@nativescript-community/ui-collectionview/commit/fda4f74b47ac7a0e21d351f3c600828c1c69a2dd))
* **android:** removed animation lib for now ([b0343f8](https://github.com/@nativescript-community/ui-collectionview/commit/b0343f85fdd2ca5d415bdc7fffd3467ecff0f12c))
* vue3 component improvement. Should be much faster ([7bc0498](https://github.com/@nativescript-community/ui-collectionview/commit/7bc0498586db2e931635b62706b26d8eca608284))

### Features

* **android:** layoutCompleted event ([3a239a3](https://github.com/@nativescript-community/ui-collectionview/commit/3a239a3473de25f8d287ea9e7f71d3a2a7449dac))

# [5.2.0](https://github.com/@nativescript-community/ui-collectionview/compare/v5.1.9...v5.2.0) (2023-09-12)

### Bug Fixes

* **Android:** animated scrollToIndex ([a1c8624](https://github.com/@nativescript-community/ui-collectionview/commit/a1c8624f0d93c784132450ed3ede383194c0c503))

### Features

* add ScrollToIndex demo in Vue3 ([28fcb5f](https://github.com/@nativescript-community/ui-collectionview/commit/28fcb5f73c7ce94ad7b48a78fd37309cd71abb62))
* **android:** smooth scrolling to position now allows to choose snap to top or bottom ([b742d08](https://github.com/@nativescript-community/ui-collectionview/commit/b742d08044a4bd92dce0f982f3f9971b1988a7c3))

## [5.1.9](https://github.com/@nativescript-community/ui-collectionview/compare/v5.1.8...v5.1.9) (2023-08-13)

### Bug Fixes

* **android:** dont use iosIgnoreSafeArea on Android ([4d234cd](https://github.com/@nativescript-community/ui-collectionview/commit/4d234cdd2922adb81f7edfcce72004bd00ffd174))
* **android:** updated native dep ([f2b6013](https://github.com/@nativescript-community/ui-collectionview/commit/f2b6013e36d990296cda2781530962b6f8fe3872))

## [5.1.8](https://github.com/@nativescript-community/ui-collectionview/compare/v5.1.7...v5.1.8) (2023-07-23)

### Bug Fixes

* **android:** prevent crash on `disposeViewHolderViews` ([cc45d61](https://github.com/@nativescript-community/ui-collectionview/commit/cc45d61b6a9dfaa6b3a7c60d0e6af82394cc4278))
* Infinite loop on scrollToIndex with vue3 component; ([09070ab](https://github.com/@nativescript-community/ui-collectionview/commit/09070ab0a25e9abc67dca6a6bd3db9f9d6706360))

## [5.1.7](https://github.com/@nativescript-community/ui-collectionview/compare/v5.1.6...v5.1.7) (2023-05-25)

### Bug Fixes

* **ios:** fix relayout issues with autoReloadItemOnLayout in some cases ([597a256](https://github.com/@nativescript-community/ui-collectionview/commit/597a25641ea9e58cc6ceb14937711fffc08673da))

## [5.1.6](https://github.com/@nativescript-community/ui-collectionview/compare/v5.1.5...v5.1.6) (2023-05-15)

### Bug Fixes

* **swipemenu:** error when using non left menu ([0b5fad2](https://github.com/@nativescript-community/ui-collectionview/commit/0b5fad2beeecd673610810f671159925391e9dd5))

## [5.1.5](https://github.com/@nativescript-community/ui-collectionview/compare/v5.1.4...v5.1.5) (2023-05-11)

### Bug Fixes

* **ios:** prevent possible wrong layout (because of safe area) on some cells ([f1b1f51](https://github.com/@nativescript-community/ui-collectionview/commit/f1b1f51218ca11a98af24484cc22bde2fc0a5e12))

## [5.1.4](https://github.com/@nativescript-community/ui-collectionview/compare/v5.1.3...v5.1.4) (2023-04-28)

### Bug Fixes

* crash if items were not objects ([44ac472](https://github.com/@nativescript-community/ui-collectionview/commit/44ac4728c07579495425fc6ce64f554952683280))

## [5.1.3](https://github.com/@nativescript-community/ui-collectionview/compare/v5.1.2...v5.1.3) (2023-04-26)

### Bug Fixes

* **ios:** ObservableArray splice fix ([97b6b72](https://github.com/@nativescript-community/ui-collectionview/commit/97b6b7240ac3175e7f12d3e2a482b4afc7e9297e))

## [5.1.2](https://github.com/@nativescript-community/ui-collectionview/compare/v5.1.1...v5.1.2) (2023-04-26)

### Bug Fixes

* **collectionview:** regresssion fix for waterfall ([b4c40ed](https://github.com/@nativescript-community/ui-collectionview/commit/b4c40eda038556870741df0672ba6f8257c1fd23))
* **waterfall:** fixed crash after latest changes to collectionview ([2e315cb](https://github.com/@nativescript-community/ui-collectionview/commit/2e315cb89b335a7a4b3ab83ae31974825f2bbefc))

## [5.1.1](https://github.com/@nativescript-community/ui-collectionview/compare/v5.1.0...v5.1.1) (2023-04-25)

### Bug Fixes

* **collectionview:** refactor to allow plugins to have more access ([ac695e5](https://github.com/@nativescript-community/ui-collectionview/commit/ac695e5ad943404c9ea79a95e88b5297296f2e51))
* **swipemenu:** multiple fixes ([6c131af](https://github.com/@nativescript-community/ui-collectionview/commit/6c131afd5806c839329d5a5c0b18812a75509b8d))
* **swipemenu:** re enable backdrop by default which prevent interaction and allows click to close ([30cd05a](https://github.com/@nativescript-community/ui-collectionview/commit/30cd05aea83e12e77429c32bb2261c3adf2b28a7))

# [5.1.0](https://github.com/@nativescript-community/ui-collectionview/compare/v5.0.4...v5.1.0) (2023-04-25)

### Bug Fixes

* **ios:** animate cell update like androi ([594ba19](https://github.com/@nativescript-community/ui-collectionview/commit/594ba19903ca15f977f8e497a81de0f5dca25f8b))
* **ios:** autoReloadItemOnLayout fix allowing cell animation triggering layout changes ([6040054](https://github.com/@nativescript-community/ui-collectionview/commit/6040054d8129cdaaa1979cbe7375e7870dd0f984))
* **swipemenu:** ensure we install gesturehandler ([5f12147](https://github.com/@nativescript-community/ui-collectionview/commit/5f121476c40ee725fbe89b2db9a8fb8d01df7b6b))
* **swipmenu:** multiple fixes ([4b048b9](https://github.com/@nativescript-community/ui-collectionview/commit/4b048b93e6cab93b3777d64f621044bf05f5e66f))

### Features

* new swipemenu plugin ([f7fb6c6](https://github.com/@nativescript-community/ui-collectionview/commit/f7fb6c6f754cb3d41a3eb659bb48c1b4086429f2))

## [5.0.4](https://github.com/@nativescript-community/ui-collectionview/compare/v5.0.3...v5.0.4) (2023-04-19)

### Bug Fixes

* **ios:** Fix refreshVisibleItems not recalculating heights ([4042b45](https://github.com/@nativescript-community/ui-collectionview/commit/4042b45b65d212a9d588b358735d645d769d2c35))
* support items on which we might have called delete on a property ([4b15df2](https://github.com/@nativescript-community/ui-collectionview/commit/4b15df21b38c0b23faaf45b358ac9b667ebc7549))

## [5.0.3](https://github.com/@nativescript-community/ui-collectionview/compare/v5.0.2...v5.0.3) (2023-04-14)

### Bug Fixes

* **ios:** revert change which broke some refresh ([b90793f](https://github.com/@nativescript-community/ui-collectionview/commit/b90793f497da686f976145cd3022f9f2c4afda15))

## [5.0.2](https://github.com/@nativescript-community/ui-collectionview/compare/v5.0.1...v5.0.2) (2023-04-06)

### Bug Fixes

* fix for angular 15.x ([c21085c](https://github.com/@nativescript-community/ui-collectionview/commit/c21085cbe145c0b8168655b252f3eb208c82b4e3))

## [5.0.1](https://github.com/@nativescript-community/ui-collectionview/compare/v5.0.0...v5.0.1) (2023-03-31)

### Bug Fixes

* **ios:** much faster cells layout + improved `autoReloadItemOnLayout` ([bd71225](https://github.com/@nativescript-community/ui-collectionview/commit/bd712259df448c87b7bc455179bba33be89cd0bd))

# [5.0.0](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.73...v5.0.0) (2023-03-30)

### Features

* **ios:** improved cell size computation ([00d2350](https://github.com/@nativescript-community/ui-collectionview/commit/00d23502fa9f9ecf0bd50395eae38a92531d2193))

### BREAKING CHANGES

* **ios:** this needs testing to ensure it does not break anything for fixed size and dynamic size templates

## [4.0.73](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.72...v4.0.73) (2023-03-28)

### Bug Fixes

* **ios:** regression fix for items size ([9df1290](https://github.com/@nativescript-community/ui-collectionview/commit/9df129032da958e7e23685d90944ca18bb8641fa))

## [4.0.72](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.71...v4.0.72) (2023-03-27)

### Bug Fixes

* **ios:** dont reset all cell sizes on ObservableArray updates. Only the ones needed ([b06ede3](https://github.com/@nativescript-community/ui-collectionview/commit/b06ede3880bf8d60fbd06564ab85faa27bc6f463))

## [4.0.71](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.70...v4.0.71) (2023-03-19)

### Bug Fixes

* **ios:** prevent crash if ObservableArray triggers a change before a first refresh has been triggered ([4a216ad](https://github.com/@nativescript-community/ui-collectionview/commit/4a216ad5b7e5e87ddd9d9a75424b02475f658148))

## [4.0.70](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.69...v4.0.70) (2023-02-05)

### Bug Fixes

* **collectionview:** native-api-usage fix ([8720ccc](https://github.com/@nativescript-community/ui-collectionview/commit/8720ccc13762bf98db12874d27e42a9371728d4f))

## [4.0.69](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.68...v4.0.69) (2023-01-26)

### Bug Fixes

* **vue:** destroy componentInstance and not the parent component ([e55f054](https://github.com/@nativescript-community/ui-collectionview/commit/e55f054c043a8d3ccc48da20b1dfbf2ae6039029))
* **vue:** properly dispose vnodes ([8ecfc4a](https://github.com/@nativescript-community/ui-collectionview/commit/8ecfc4a8ffa0d5f14122ebeff5a91502a3fc2121))

## [4.0.68](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.67...v4.0.68) (2023-01-24)

### Bug Fixes

* **android:** native-api-usage fix ([f4afcc3](https://github.com/@nativescript-community/ui-collectionview/commit/f4afcc39344e2040eb59da3f5d6f7528a6fafcfe))

## [4.0.67](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.66...v4.0.67) (2023-01-24)

### Bug Fixes

* **android:** native-api-usage fix ([1fe110a](https://github.com/@nativescript-community/ui-collectionview/commit/1fe110ad5af0c65c920a9339a21f41ed409cf094))
* **android:** native-api-usage fix ([809e063](https://github.com/@nativescript-community/ui-collectionview/commit/809e063a993f3151969db5b3754b1ab9f2f9f482))

## [4.0.66](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.65...v4.0.66) (2023-01-20)

### Bug Fixes

* ensure `itemTemplateSelector` is called with the right context ([3c45096](https://github.com/@nativescript-community/ui-collectionview/commit/3c450965a70c33d2c7f6edbfde6f4ad4058a15f6))

## [4.0.65](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.64...v4.0.65) (2022-12-18)

### Bug Fixes

* invalid imports ([e5202d4](https://github.com/@nativescript-community/ui-collectionview/commit/e5202d45f1f13d6c272501a52372d2dc0a3d51a7))

## [4.0.64](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.63...v4.0.64) (2022-12-01)

**Note:** Version bump only for package nativeScript-collectionview

## [4.0.63](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.62...v4.0.63) (2022-10-05)

### Bug Fixes

* core xml builder fix ([d6ca2b6](https://github.com/@nativescript-community/ui-collectionview/commit/d6ca2b6aead2f43f2ee456435cbf846ed225d1a5))

## [4.0.62](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.61...v4.0.62) (2022-09-07)

### Bug Fixes

* **collectionview:** ios removed logs ([556fbb2](https://github.com/@nativescript-community/ui-collectionview/commit/556fbb21056d076a92dadc7cab3e1b05800f792f))

## [4.0.61](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.60...v4.0.61) (2022-09-07)

### Bug Fixes

* **collectionview:** default `autoReloadItemOnLayout` to false ([f826394](https://github.com/@nativescript-community/ui-collectionview/commit/f826394765116415fd4ded81f8da7b63552d853b))

## [4.0.60](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.59...v4.0.60) (2022-09-02)

### Bug Fixes

* **collectionview:** ios fixes for `autoReloadItemOnLayout` ([d19393d](https://github.com/@nativescript-community/ui-collectionview/commit/d19393d77080f8cf8f778107a25f5c42849b8fad))
* **ios:** no need to display cells if collectionview not layed out ([ef61912](https://github.com/@nativescript-community/ui-collectionview/commit/ef6191252a3c5ddbb4a9eae0018769b16397cde7))

## [4.0.59](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.58...v4.0.59) (2022-09-02)

### Features

* **collectionview:** iOS added `autoReloadItemOnLayout` ([554b2d5](https://github.com/@nativescript-community/ui-collectionview/commit/554b2d50b74750555070dde8067105256b61fd81))

## [4.0.58](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.57...v4.0.58) (2022-07-28)

**Note:** Version bump only for package @nativescript-community/ui-collectionview

## [4.0.57](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.56...v4.0.57) (2022-07-19)

### Bug Fixes

* **collectionview:** angular view disposing fix ([1cee7b8](https://github.com/@nativescript-community/ui-collectionview/commit/1cee7b8fc2455bd2250f106e8bc396a6e24b4c6a))
* **collectionview:** view disposing fix ([36bf7bc](https://github.com/@nativescript-community/ui-collectionview/commit/36bf7bc9fcdb8b802a6fe61368a9a82e200a61f1))

## [4.0.56](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.55...v4.0.56) (2022-07-17)

### Bug Fixes

* **android:** fix for collectionview + gesturehandlers ([3f87c16](https://github.com/@nativescript-community/ui-collectionview/commit/3f87c167792e129fe96a4c4cf745fd827362aaf6))

## [4.0.55](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.54...v4.0.55) (2022-07-16)

### Bug Fixes

* **collectionview:** recycling/dispose support thanks to [@edusperoni](https://github.com/edusperoni) ([400ebaa](https://github.com/@nativescript-community/ui-collectionview/commit/400ebaa3d58bbd9ad5c13da53f28aec099458c1b))

## [4.0.54](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.53...v4.0.54) (2022-07-15)

### Bug Fixes

* **collectionview:** fix regression after last changes ([8c9944e](https://github.com/@nativescript-community/ui-collectionview/commit/8c9944edabde2689e0b69526606808b781bef61c))

## [4.0.53](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.52...v4.0.53) (2022-07-11)

### Bug Fixes

* **collection,android:** prevent memory leaks (keeping references to viewHolders) ([845ef09](https://github.com/@nativescript-community/ui-collectionview/commit/845ef09e37325d5013f4d755db2f4a458eb36357))

## [4.0.52](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.51...v4.0.52) (2022-05-17)

### Bug Fixes

* **collectionview:** android fix for spanSize ([d29b02b](https://github.com/@nativescript-community/ui-collectionview/commit/d29b02b11ac7b66368da555c07ab93e5bbe89915))

## [4.0.51](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.50...v4.0.51) (2022-05-14)

### Bug Fixes

* svelte batch update ([f9a708a](https://github.com/@nativescript-community/ui-collectionview/commit/f9a708ab71d9c278cefa4be8f12135ad480297af))

## [4.0.50](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.49...v4.0.50) (2022-05-12)

### Bug Fixes

* **collectionview:** vue fix for slider reusing ([43114dc](https://github.com/@nativescript-community/ui-collectionview/commit/43114dceb9a21fc772465ab15894efdab5cccde2))

## [4.0.49](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.48...v4.0.49) (2022-04-30)

### Bug Fixes

* **android:** prevent unecessary duplicate layouts ([332f8db](https://github.com/@nativescript-community/ui-collectionview/commit/332f8dbb10027fafaffbcbad52e89531a5998c06))
* clean script ([8c02617](https://github.com/@nativescript-community/ui-collectionview/commit/8c026179a08b0076b9a3d7820aea5f1d59e3e15c))

### Features

* new “binded” event for when a template is binded (reused) ([0813487](https://github.com/@nativescript-community/ui-collectionview/commit/0813487359aa1cf8138e0e19b5a4d3d3b6c178d5))

## [4.0.48](https://github.com/@nativescript-community/ui-collectionview/compare/v4.0.47...v4.0.48) (2021-11-25)

### Bug Fixes

* **ios:** measurement fix on orientation change ([62d7ba9](https://github.com/@nativescript-community/ui-collectionview/commit/62d7ba96c7140661c08e94675fdbb8dd864d1b74))
* vue templates demo span ([5498c02](https://github.com/@nativescript-community/ui-collectionview/commit/5498c02d3b5223b2c732dc66f19c2336d4eab95f))

### Reverts

* Revert "chore: cleanup" ([d42d50c](https://github.com/@nativescript-community/ui-collectionview/commit/d42d50cc90c4e8c94d668b7d0ae711f7c8e132c0))

## [4.0.47](https://github.com/Akylas/nativescript-collectionview/compare/v4.0.46...v4.0.47) (2021-11-10)

### Bug Fixes

* file permissions ([52babd6](https://github.com/Akylas/nativescript-collectionview/commit/52babd68e7c64a0fded8433deac53cb08d5b3885))
* **waterfall:** fix issue with item marging ([08543ef](https://github.com/Akylas/nativescript-collectionview/commit/08543ef93b4722612fbc763b43f5bd90a62d9771))

### Features

* add demo for templates ([c9a3eb5](https://github.com/Akylas/nativescript-collectionview/commit/c9a3eb504bfc79c655e2ecdc51ebd2b8b21598f9))
* add horizontal grid demo ([064873a](https://github.com/Akylas/nativescript-collectionview/commit/064873a25bc1b72ebc0f3da5b49a8c51bbc11693))
* add waterfall demo ([12c912d](https://github.com/Akylas/nativescript-collectionview/commit/12c912d73a2b34b0c4883a6ce120bafd74ecf45d))
