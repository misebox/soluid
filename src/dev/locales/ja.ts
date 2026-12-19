export const ja: Record<string, string> = {
  // AccordionItemProps
  "AccordionItemProps.title": "アコーディオン項目の見出しテキスト",
  "AccordionItemProps.open": "展開状態かどうか",
  "AccordionItemProps.disabled": "展開・折りたたみを無効化",
  "AccordionItemProps.class": "追加CSSクラス",
  "AccordionItemProps.children": "展開時に表示されるコンテンツ",

  // AccordionProps
  "AccordionProps.children": "AccordionItem要素",
  "AccordionProps.class": "追加CSSクラス",
  "AccordionProps.density": "コンポーネントの密度",

  // AlertProps
  "AlertProps.variant": "表示スタイル: success, danger, warning, info",
  "AlertProps.children": "アラートの内容",
  "AlertProps.onDismiss": "閉じるボタンクリック時のコールバック",
  "AlertProps.dismissLabel": "閉じるボタンのアクセシブルラベル",
  "AlertProps.class": "追加CSSクラス",
  "AlertProps.density": "コンポーネントの密度",

  // AppShellProps
  "AppShellProps.header": "上部のバーの内容。サイドバーを開閉するボタンの後に並ぶ",
  "AppShellProps.sidebar": "サイドバーの内容。nav 要素の中に入る",
  "AppShellProps.children": "ページの内容",
  "AppShellProps.open": "サイドバーをページの横に表示するかどうか。省略すると部品が状態を持ち、開いた状態で始まる",
  "AppShellProps.onOpenChange": "ボタンでページの横のサイドバーを開閉したときのコールバック",
  "AppShellProps.phoneOpen":
    "768px 以下の幅で、サイドバーをページに重ねて開くかどうか。省略すると部品が状態を持ち、閉じた状態で始まる",
  "AppShellProps.onPhoneOpenChange": "ページに重ねたサイドバーを開閉したときのコールバック",
  "AppShellProps.sidebarWidth": "サイドバーの幅 (CSS の長さ)",
  "AppShellProps.mainAs": "ページの内容を囲む要素。外側に main があるページでは div にする",
  "AppShellProps.sidebarLabel": "サイドバーのナビゲーションのアクセシブルラベル",
  "AppShellProps.skipLabel": "サイドバーを飛ばして本文へ移るリンクの文字",
  "AppShellProps.toggleLabel": "サイドバーを開閉するボタンのアクセシブルラベル",
  "AppShellProps.closeLabel": "スマホの幅で表示する閉じるボタンのアクセシブルラベル",
  "AppShellProps.class": "追加のCSSクラス",
  "AppShellProps.density": "コンポーネントの密度",

  // AspectRatioProps
  "AspectRatioProps.ratio": "幅÷高さの比率 (例: 16 / 9)",
  "AspectRatioProps.children": "確保された領域いっぱいに広がるコンテンツ",
  "AspectRatioProps.class": "追加のCSSクラス",
  "AspectRatioProps.density": "コンポーネントの密度",

  // AvatarGroupProps
  "AvatarGroupProps.max": "+Nチップにまとめる前に表示するアバター数",
  "AvatarGroupProps.size": "超過チップのサイズ。Avatarのサイズに合わせる",
  "AvatarGroupProps.overflowLabel": "超過チップのアクセシブルラベルを生成する関数",
  "AvatarGroupProps.children": "Avatar要素",
  "AvatarGroupProps.class": "追加のCSSクラス",
  "AvatarGroupProps.density": "コンポーネントの密度",

  // AvatarProps
  "AvatarProps.src": "画像URL",
  "AvatarProps.alt": "画像の代替テキスト",
  "AvatarProps.name": "イニシャル表示用の名前",
  "AvatarProps.size": "アバターのサイズ",
  "AvatarProps.variant": "カラーバリアント",
  "AvatarProps.class": "追加CSSクラス",
  "AvatarProps.density": "コンポーネントの密度",

  // BadgeProps
  "BadgeProps.variant": "カラーバリアント",
  "BadgeProps.fill": "塗りスタイル: subtle または solid",
  "BadgeProps.size": "バッジのサイズ",
  "BadgeProps.children": "バッジの内容",
  "BadgeProps.class": "追加CSSクラス",
  "BadgeProps.density": "コンポーネントの密度",

  // BreadcrumbItemProps
  "BreadcrumbItemProps.href": "リンクURL",
  "BreadcrumbItemProps.current": "現在のページとしてマーク",
  "BreadcrumbItemProps.class": "追加CSSクラス",
  "BreadcrumbItemProps.children": "パンくずラベル",

  // BreadcrumbProps
  "BreadcrumbProps.children": "BreadcrumbItem要素",
  "BreadcrumbProps.label": "ナビゲーションランドマークのアクセシブルラベル",
  "BreadcrumbProps.class": "追加CSSクラス",
  "BreadcrumbProps.density": "コンポーネントの密度",

  // ButtonProps
  "ButtonProps.iconLeft": "ラベル左側のアイコン",
  "ButtonProps.iconRight": "ラベル右側のアイコン",
  "ButtonProps.loading": "ローディング表示して無効化",
  "ButtonProps.children": "ボタンラベル",
  "ButtonProps.variant": "表示スタイル: primary, neutral, danger, ghost",
  "ButtonProps.disabled": "操作を無効化",
  "ButtonProps.size": "ボタンのサイズ",
  "ButtonProps.class": "追加CSSクラス",
  "ButtonProps.density": "コンポーネントの密度",

  // ButtonGroupProps
  "ButtonGroupProps.orientation": "ボタンを水平・垂直どちらに並べるか",
  "ButtonGroupProps.attached": "ボタンを1つの視覚的なまとまりに結合",
  "ButtonGroupProps.label": "アクション群を説明するアクセシブルラベル",
  "ButtonGroupProps.children": "Button要素",
  "ButtonGroupProps.class": "追加のCSSクラス",
  "ButtonGroupProps.density": "コンポーネントの密度",

  // CalendarProps
  "CalendarProps.value": "選択中の日 (YYYY-MM-DD)",
  "CalendarProps.onChange": "日が選択されたときのコールバック",
  "CalendarProps.month": "表示中の月 (YYYY-MM)。省略時はカレンダーが管理",
  "CalendarProps.onMonthChange": "表示月が変わったときのコールバック",
  "CalendarProps.min": "選択可能な最も古い日（含む）",
  "CalendarProps.max": "選択可能な最も新しい日（含む）",
  "CalendarProps.weekStartsOn": "週の先頭列: 0 日曜、1 月曜",
  "CalendarProps.locale": "月名・曜日名に使う BCP 47 タグ（既定: ページの lang、なければブラウザの言語）",
  "CalendarProps.label": "グリッドのアクセシブルラベル",
  "CalendarProps.previousLabel": "前月ボタンのアクセシブルラベル",
  "CalendarProps.nextLabel": "翌月ボタンのアクセシブルラベル",
  "CalendarProps.rangeStart": "強調表示する期間の最初の日 (YYYY-MM-DD)",
  "CalendarProps.rangeEnd": "期間の最後の日。省略中はポインターを重ねた日かフォーカス中の日までを仮に表示する",
  "CalendarProps.class": "追加のCSSクラス",
  "CalendarProps.density": "コンポーネントの密度",

  // CarouselProps
  "CarouselProps.index": "表示中のスライドのインデックス",
  "CarouselProps.onIndexChange": "スワイプを含め、スライドが変わったときのコールバック",
  "CarouselProps.loop": "端で反対側へ循環させる",
  "CarouselProps.hideDots": "ドットインジケーターを隠す",
  "CarouselProps.label": "カルーセル領域のアクセシブルラベル",
  "CarouselProps.previousLabel": "前スライドボタンのアクセシブルラベル",
  "CarouselProps.nextLabel": "次スライドボタンのアクセシブルラベル",
  "CarouselProps.dotLabel": "スライドとドットのアクセシブルラベルを生成する関数",
  "CarouselProps.children": "1スライドにつき1要素",
  "CarouselProps.class": "追加のCSSクラス",
  "CarouselProps.density": "コンポーネントの密度",

  // CardBodyProps
  "CardBodyProps.class": "追加CSSクラス",
  "CardBodyProps.children": "カード本文の内容",

  // CardFooterProps
  "CardFooterProps.class": "追加CSSクラス",
  "CardFooterProps.children": "カードフッターの内容",

  // CardHeaderProps
  "CardHeaderProps.class": "追加CSSクラス",
  "CardHeaderProps.children": "カードヘッダーの内容",

  // CardProps
  "CardProps.variant": "カードスタイル: outlined または elevated",
  "CardProps.children": "カードの内容 (Header, Body, Footer)",
  "CardProps.class": "追加CSSクラス",
  "CardProps.density": "コンポーネントの密度",

  // ChatInputProps
  "ChatInputProps.value": "入力欄のテキスト。省略すると部品が自分で持つ",
  "ChatInputProps.onInput": "テキストが変わったときのコールバック",
  "ChatInputProps.onSend":
    '送信キーまたは送信ボタンで、テキストを渡して呼ばれるコールバック。その後、入力欄は空になり onInput("") が呼ばれる',
  "ChatInputProps.sendKey":
    "送信するキー。Enter、Ctrl+Enter か ⌘+Enter（mod+enter）、ボタンだけ（none）から選ぶ。Shift+Enter は常に改行",
  "ChatInputProps.busy": "返答の途中。送信できず、送信ボタンが停止ボタンになる",
  "ChatInputProps.onStop": "停止ボタンが押されたときのコールバック",
  "ChatInputProps.disabled": "入力と送信を無効化",
  "ChatInputProps.maxRows": "入力欄が広がる最大の行数。超えるとスクロールする",
  "ChatInputProps.label": "入力欄のアクセシブルラベル",
  "ChatInputProps.sendLabel": "送信ボタンのアクセシブルラベル",
  "ChatInputProps.stopLabel": "停止ボタンのアクセシブルラベル",
  "ChatInputProps.class": "追加CSSクラス",
  "ChatInputProps.density": "コンポーネントの密度",

  // ChatMessageProps
  "ChatMessageProps.side": "sent は自分のメッセージ、received は相手のメッセージ",
  "ChatMessageProps.name": "書いた人の名前",
  "ChatMessageProps.avatar": "メッセージの横に置くアバター要素",
  "ChatMessageProps.time": "メッセージの下に表示する時刻",
  "ChatMessageProps.pending": "文章を書いている途中。スクリーンリーダーは書き終わるまで読み上げを待つ",
  "ChatMessageProps.pendingLabel": "書いている途中の印のアクセシブルラベル",
  "ChatMessageProps.children": "メッセージの内容。文字だけのときは改行を残す",
  "ChatMessageProps.class": "追加CSSクラス",
  "ChatMessageProps.density": "コンポーネントの密度",

  // ChatMessagesProps
  "ChatMessagesProps.label": "メッセージ一覧のアクセシブルラベル",
  "ChatMessagesProps.jumpLabel": "最新のメッセージへ戻るボタンのアクセシブルラベル",
  "ChatMessagesProps.children": "ChatMessage 要素（古い順）",
  "ChatMessagesProps.class": "追加CSSクラス。高さはここか style で指定する",
  "ChatMessagesProps.density": "コンポーネントの密度",

  // CheckboxGroupProps
  "CheckboxGroupProps.value": "選択中の値の配列",
  "CheckboxGroupProps.onChange": "選択変更時のコールバック",
  "CheckboxGroupProps.label": "グループラベル",
  "CheckboxGroupProps.error": "エラーメッセージ",
  "CheckboxGroupProps.hint": "ヒントテキスト",
  "CheckboxGroupProps.children": "Checkbox要素",
  "CheckboxGroupProps.class": "追加CSSクラス",
  "CheckboxGroupProps.density": "コンポーネントの密度",

  // CheckboxProps
  "CheckboxProps.checked": "チェック状態かどうか",
  "CheckboxProps.onChange": "チェック状態変更時のコールバック",
  "CheckboxProps.indeterminate": "不確定状態を表示",
  "CheckboxProps.disabled": "操作を無効化",
  "CheckboxProps.size": "チェックボックスのサイズ",
  "CheckboxProps.label": "ラベル文字列。これも children も無いとチェックボックスに読み上げ名が付かない",
  "CheckboxProps.value": "CheckboxGroupで使用する値",
  "CheckboxProps.error": "エラーメッセージ",
  "CheckboxProps.hint": "ヒントテキスト",
  "CheckboxProps.children": "カスタムラベル内容",
  "CheckboxProps.class": "追加CSSクラス",
  "CheckboxProps.density": "コンポーネントの密度",

  // CollapsibleProps
  "CollapsibleProps.open": "パネルが展開されているか",
  "CollapsibleProps.onOpenChange": "トリガー操作時のコールバック",
  "CollapsibleProps.title": "トリガーの内容",
  "CollapsibleProps.disabled": "トリガーを無効化",
  "CollapsibleProps.children": "展開時に表示されるコンテンツ",
  "CollapsibleProps.class": "追加のCSSクラス",
  "CollapsibleProps.density": "コンポーネントの密度",

  // ColorPickerControlProps
  "ColorPickerControlProps.value": "選択中の色 (#rrggbb)",
  "ColorPickerControlProps.onChange": "色が変わったときのコールバック",
  "ColorPickerControlProps.swatches": "パネルに並べるプリセット色",
  "ColorPickerControlProps.required": "入力を必須にする",
  "ColorPickerControlProps.id": "トリガーの id。FormField のラベルはこれを指す",
  "ColorPickerControlProps.name":
    "フォーム送信時の name。値は視覚的に隠したテキスト入力で送られ、required の検証対象になる",
  "ColorPickerControlProps.panelLabel": "パネルのアクセシブルラベル",
  "ColorPickerControlProps.swatchLabel": "プリセット色のアクセシブルラベルを生成する関数",
  "ColorPickerControlProps.customLabel": "ネイティブカラー入力のラベル",
  "ColorPickerControlProps.hexLabel": "HEX入力欄のラベル",

  // ColorPickerProps
  "ColorPickerProps.label": "フィールドラベル",
  "ColorPickerProps.error": "エラーメッセージ",
  "ColorPickerProps.hint": "ヒントテキスト",

  // CommandPaletteProps
  "CommandPaletteProps.open": "パレットの表示状態",
  "CommandPaletteProps.onOpenChange": "パレットの開閉時のコールバック",
  "CommandPaletteProps.commands": "表示順に並べたコマンド",
  "CommandPaletteProps.onSelect": "選択されたコマンドを受け取るコールバック",
  "CommandPaletteProps.placeholder": "検索欄のプレースホルダー",
  "CommandPaletteProps.emptyLabel": "一致するものがないときに表示するテキスト",
  "CommandPaletteProps.label": "ダイアログのアクセシブルラベル",
  "CommandPaletteProps.filter": "label と keywords に対する既定の一致判定を上書きする関数",

  // ComboboxControlProps
  "ComboboxControlProps.value": "現在選択されている値",
  "ComboboxControlProps.onChange": "候補が選択されたときのコールバック",
  "ComboboxControlProps.options": "選択可能なオプションの配列",
  "ComboboxControlProps.placeholder": "未選択時に表示されるプレースホルダー",
  "ComboboxControlProps.required": "入力を必須にする",
  "ComboboxControlProps.id": "input の id。FormField のラベルはこれを指す",
  "ComboboxControlProps.name": "フォーム送信時の name。ラベルではなく値が hidden フィールドで送られる",
  "ComboboxControlProps.emptyLabel": "検索結果が0件のときに表示するテキスト",
  "ComboboxControlProps.filter": "既定の大文字小文字を無視した部分一致を上書きする関数",

  // ComboboxProps
  "ComboboxProps.label": "フィールドラベル",
  "ComboboxProps.error": "エラーメッセージ",
  "ComboboxProps.hint": "ヒントテキスト",

  // MultiSelectControlProps
  "MultiSelectControlProps.value": "現在選択されている値の配列",
  "MultiSelectControlProps.onChange": "候補を追加または削除したときに、新しい値の配列を受け取るコールバック",
  "MultiSelectControlProps.options": "選択可能なオプションの配列",
  "MultiSelectControlProps.placeholder": "未選択時に表示されるプレースホルダー",
  "MultiSelectControlProps.required": "1 つ以上の選択を必須にする",
  "MultiSelectControlProps.id": "input の id。FormField のラベルはこれを指す",
  "MultiSelectControlProps.name": "フォーム送信時の name。選択した値がそれぞれ hidden フィールドで送られる",
  "MultiSelectControlProps.emptyLabel": "検索結果が0件のときに表示するテキスト",
  "MultiSelectControlProps.filter": "既定の大文字小文字を無視した部分一致を上書きする関数",
  "MultiSelectControlProps.removeLabel": "チップの削除ボタンのアクセシブルな名前を、ラベルから作る関数",

  // MultiSelectProps
  "MultiSelectProps.label": "フィールドラベル",
  "MultiSelectProps.error": "エラーメッセージ",
  "MultiSelectProps.hint": "ヒントテキスト",

  // ConfirmDialogProps
  "ConfirmDialogProps.size": "ダイアログの幅: sm, md, lg",
  "ConfirmDialogProps.confirmLabel": "呼び出し側が指定しないときの、確定ボタンの文字",
  "ConfirmDialogProps.cancelLabel": "呼び出し側が指定しないときの、取り消しボタンの文字",
  "ConfirmDialogProps.class": "追加CSSクラス",
  "ConfirmDialogProps.density": "コンポーネントの密度",

  // ContextMenuProps
  "ContextMenuProps.content": "MenuItem と MenuSeparator で構成するメニュー本体",
  "ContextMenuProps.label": "メニューのアクセシブルラベル",
  "ContextMenuProps.children": "右クリックに反応する領域",
  "ContextMenuProps.class": "追加のCSSクラス",
  "ContextMenuProps.density": "コンポーネントの密度",

  // ContainerProps
  "ContainerProps.size": "コンテンツの最大幅",
  "ContainerProps.padded": "コンテナ内側に左右パディングを適用",
  "ContainerProps.children": "ページコンテンツ",
  "ContainerProps.class": "追加のCSSクラス",
  "ContainerProps.density": "コンポーネントの密度",

  // DatePickerControlProps
  "DatePickerControlProps.value": "選択中の日 (YYYY-MM-DD)",
  "DatePickerControlProps.onChange": "日が選択されたときのコールバック",
  "DatePickerControlProps.min": "選択可能な最も古い日（含む）",
  "DatePickerControlProps.max": "選択可能な最も新しい日（含む）",
  "DatePickerControlProps.weekStartsOn": "週の先頭列: 0 日曜、1 月曜",
  "DatePickerControlProps.locale": "月名・曜日名に使う BCP 47 タグ（既定: ページの lang、なければブラウザの言語）",
  "DatePickerControlProps.placeholder": "未選択時に表示するテキスト",
  "DatePickerControlProps.required": "入力を必須にする",
  "DatePickerControlProps.id": "トリガーの id。FormField のラベルはこれを指す",
  "DatePickerControlProps.name":
    "フォーム送信時の name。値は視覚的に隠したテキスト入力で送られ、required の検証対象になる",
  "DatePickerControlProps.format": "フィールド表示用に値を整形する関数",
  "DatePickerControlProps.openLabel": "カレンダーポップオーバーのアクセシブルラベル",

  // DatePickerProps
  "DatePickerProps.label": "フィールドラベル",
  "DatePickerProps.error": "エラーメッセージ",
  "DatePickerProps.hint": "ヒントテキスト",

  // DateRangePickerControlProps
  "DateRangePickerControlProps.value": "選択中の期間 [開始日, 終了日]（各 YYYY-MM-DD）",
  "DateRangePickerControlProps.onChange": "開始日と終了日の両方が選択されたときのコールバック",
  "DateRangePickerControlProps.min": "選択可能な最も古い日（含む）",
  "DateRangePickerControlProps.max": "選択可能な最も新しい日（含む）",
  "DateRangePickerControlProps.weekStartsOn": "週の先頭列: 0 日曜、1 月曜",
  "DateRangePickerControlProps.locale": "月名・曜日名に使う BCP 47 タグ（既定: ページの lang、なければブラウザの言語）",
  "DateRangePickerControlProps.placeholder": "未選択時に表示するテキスト",
  "DateRangePickerControlProps.required": "入力を必須にする",
  "DateRangePickerControlProps.id": "トリガーの id。FormField のラベルはこれを指す",
  "DateRangePickerControlProps.name":
    "フォーム送信時の name。日付は <name>-start と <name>-end の視覚的に隠したテキスト入力で送られ、required の検証対象になる",
  "DateRangePickerControlProps.format": "フィールド表示用に各日付を整形する関数",
  "DateRangePickerControlProps.openLabel": "カレンダーポップオーバーのアクセシブルラベル",

  // DateRangePickerProps
  "DateRangePickerProps.label": "フィールドラベル",
  "DateRangePickerProps.error": "エラーメッセージ",
  "DateRangePickerProps.hint": "ヒントテキスト",

  // DescriptionListProps
  "DescriptionListProps.items": "{ term, description } ペアの配列",
  "DescriptionListProps.columns": "カラム数 (1 または 2)",
  "DescriptionListProps.class": "追加CSSクラス",
  "DescriptionListProps.density": "コンポーネントの密度",

  // DialogBodyProps
  "DialogBodyProps.class": "追加CSSクラス",
  "DialogBodyProps.children": "ダイアログ本文の内容",

  // DialogFooterProps
  "DialogFooterProps.class": "追加CSSクラス",
  "DialogFooterProps.children": "ダイアログフッターの内容",

  // DialogHeaderProps
  "DialogDescriptionProps.class": "追加CSSクラス",
  "DialogDescriptionProps.children": "ダイアログの用途を説明する一文",
  "DialogHeaderProps.class": "追加CSSクラス",
  "DialogHeaderProps.children": "ダイアログヘッダーの内容",

  // DialogProps
  "DialogProps.open": "ダイアログの表示状態",
  "DialogProps.onClose": "ダイアログを閉じるコールバック",
  "DialogProps.size": "ダイアログの幅: sm, md, lg",
  "DialogProps.children": "ダイアログの内容 (Header, Body, Footer)",
  "DialogProps.class": "追加CSSクラス",
  "DialogProps.density": "コンポーネントの密度",

  // DividerProps
  "DividerProps.orientation": "水平または垂直",
  "DividerProps.class": "追加CSSクラス",
  "DividerProps.density": "コンポーネントの密度",

  // DrawerBodyProps
  "DrawerBodyProps.class": "追加CSSクラス",
  "DrawerBodyProps.children": "ドロワー本文の内容",

  // DrawerFooterProps
  "DrawerFooterProps.class": "追加CSSクラス",
  "DrawerFooterProps.children": "ドロワーフッターの内容",

  // DrawerHeaderProps
  "DrawerHeaderProps.class": "追加CSSクラス",
  "DrawerHeaderProps.children": "ドロワーヘッダーの内容",

  // DrawerProps
  "DrawerProps.open": "ドロワーの表示状態",
  "DrawerProps.onClose": "ドロワーを閉じるコールバック",
  "DrawerProps.side": "左または右からスライド",
  "DrawerProps.size": "ドロワーの幅: sm, md, lg、または画面幅いっぱいの full",
  "DrawerProps.children": "ドロワーの内容",
  "DrawerProps.class": "追加CSSクラス",
  "DrawerProps.density": "コンポーネントの密度",

  // EmptyStateProps
  "EmptyStateProps.title": "メインメッセージ",
  "EmptyStateProps.description": "補足テキスト",
  "EmptyStateProps.icon": "アイコン要素",
  "EmptyStateProps.action": "アクション要素 (例: ボタン)",
  "EmptyStateProps.class": "追加CSSクラス",
  "EmptyStateProps.density": "コンポーネントの密度",

  // FileUploadProps
  "FileUploadProps.onSelect": "ドロップまたは選択で追加されたファイルのコールバック",
  "FileUploadProps.accept": "file input に渡す accept 属性",
  "FileUploadProps.multiple": "複数ファイルの選択を許可",
  "FileUploadProps.disabled": "ドロップゾーンと選択を無効化",
  "FileUploadProps.label": "ドロップゾーン内に表示する説明",
  "FileUploadProps.hint": "説明の下に表示する補足テキスト",
  "FileUploadProps.files": "ドロップゾーンの下に一覧表示するファイル",
  "FileUploadProps.onRemove": "一覧のファイルが削除されたときのコールバック",
  "FileUploadProps.removeLabel": "削除ボタンのアクセシブルラベルを生成する関数",
  "FileUploadProps.class": "追加のCSSクラス",
  "FileUploadProps.density": "コンポーネントの密度",

  // FormFieldProps
  "FormFieldProps.label": "フィールドラベル",
  "FormFieldProps.id": "ラベルが指すコントロールの id。省略時は自動生成",
  "FormFieldProps.error": "エラーメッセージ",
  "FormFieldProps.hint": "ヒントテキスト",
  "FormFieldProps.required": "必須インジケーターを表示",
  "FormFieldProps.children": "フォーム入力要素",
  "FormFieldProps.class": "追加CSSクラス",
  "FormFieldProps.density": "コンポーネントの密度",

  // GridProps
  "GridProps.columns": "固定カラム数。minItemWidth指定時は無視される",
  "GridProps.minItemWidth": "レスポンシブ指定。この幅以上のカラムを可能な限り並べる",
  "GridProps.fit": "minItemWidth 指定時。fit は項目のある列を行いっぱいに広げ、fill は空の列を残す",
  "GridProps.gap": "セル間の間隔",
  "GridProps.align": "セルの垂直方向の揃え",
  "GridProps.children": "グリッドのセル",
  "GridProps.class": "追加のCSSクラス",
  "GridProps.density": "コンポーネントの密度",

  // HeadingProps
  "HeadingProps.level": "文書構造上の見出しレベル (h1〜h6として出力)",
  "HeadingProps.size": "見た目のサイズ。levelとは独立",
  "HeadingProps.children": "見出しテキスト",
  "HeadingProps.class": "追加のCSSクラス",
  "HeadingProps.density": "コンポーネントの密度",

  // HStackProps
  "HStackProps.gap": "間隔レベル (1-6)",
  "HStackProps.align": "交差軸の配置",
  "HStackProps.justify": "主軸の配置",
  "HStackProps.wrap": "折り返しを許可",
  "HStackProps.children": "子要素",
  "HStackProps.class": "追加CSSクラス",
  "HStackProps.density": "コンポーネントの密度",

  // IconButtonProps
  "IconButtonProps.icon": "アイコン要素",
  "IconButtonProps.aria-label": "アクセシビリティラベル (必須)",
  "IconButtonProps.variant": "表示スタイル: primary, neutral, danger, ghost",
  "IconButtonProps.disabled": "操作を無効化",
  "IconButtonProps.size": "ボタンのサイズ",
  "IconButtonProps.class": "追加CSSクラス",
  "IconButtonProps.density": "コンポーネントの密度",

  // KbdProps
  "KbdProps.size": "キーのサイズ",
  "KbdProps.children": "キーのラベル",
  "KbdProps.class": "追加のCSSクラス",
  "KbdProps.density": "コンポーネントの密度",

  // LinkProps
  "LinkProps.href": "リンク先URL",
  "LinkProps.external": "新しいタブで開き、対応するrel属性を付与",
  "LinkProps.externalLabel": "外部リンク時にスクリーンリーダー向けに追加されるテキスト",
  "LinkProps.underline": "下線の表示条件: always, hover, none",
  "LinkProps.tone": "カラーロール: primary, neutral, danger",
  "LinkProps.children": "リンクテキスト",
  "LinkProps.class": "追加のCSSクラス",
  "LinkProps.density": "コンポーネントの密度",

  // MenuItemProps
  "MenuItemProps.class": "追加CSSクラス",
  "MenuItemProps.disabled": "操作を無効化",
  "MenuItemProps.onSelect": "選択時のコールバック",
  "MenuItemProps.children": "メニュー項目のラベル",

  // MenuProps
  "MenuProps.open": "メニューの開閉状態",
  "MenuProps.onOpenChange": "開閉状態変更時のコールバック",
  "MenuProps.placement": "ドロップダウンの配置",
  "MenuProps.trigger": "トリガーの内容。ボタンではなく素の内容を渡す（ボタンはコンポーネントが用意する）",
  "MenuProps.triggerLabel": "トリガーボタンのアクセシブルな名前（トリガーがアイコンだけのときに必要）",
  "MenuProps.triggerVariant":
    "トリガーをこの variant の Button と同じ見た目にする。これも triggerSize もなければ、見た目は付かない",
  "MenuProps.triggerSize": "トリガーをこのサイズの Button と同じ見た目にする",
  "MenuProps.children": "MenuItem要素",
  "MenuProps.class": "追加CSSクラス",
  "MenuProps.density": "コンポーネントの密度",

  // MenuSeparatorProps
  "MenuSeparatorProps.class": "追加CSSクラス",

  // NumberInputProps
  "NumberInputProps.value": "現在の数値",
  "NumberInputProps.onInput": "値変更時のコールバック",
  "NumberInputProps.min": "最小値",
  "NumberInputProps.max": "最大値",
  "NumberInputProps.step": "ステップ値",
  "NumberInputProps.label": "フィールドラベル",
  "NumberInputProps.error": "エラーメッセージ",
  "NumberInputProps.hint": "ヒントテキスト",
  "NumberInputProps.required": "必須インジケーターを表示",
  "NumberInputProps.disabled": "操作を無効化",
  "NumberInputProps.size": "入力欄のサイズ",
  "NumberInputProps.class": "追加CSSクラス",
  "NumberInputProps.density": "コンポーネントの密度",

  // PaginationProps
  "PaginationProps.page": "現在のページ番号",
  "PaginationProps.totalPages": "総ページ数",
  "PaginationProps.onChange": "ページ変更時のコールバック",
  "PaginationProps.size": "ボタンのサイズ",
  "PaginationProps.showPages": "ページ番号ボタンを表示",
  "PaginationProps.maxVisible": "表示するページボタンの最大数",
  "PaginationProps.label": "ナビゲーションランドマークのアクセシブルラベル",
  "PaginationProps.previousLabel": "前ページボタンのテキストとアクセシブルラベル",
  "PaginationProps.nextLabel": "次ページボタンのテキストとアクセシブルラベル",
  "PaginationProps.pageLabel": "ページ番号ボタンのアクセシブルラベルを生成する関数",
  "PaginationProps.class": "追加CSSクラス",
  "PaginationProps.density": "コンポーネントの密度",

  // PinInputProps
  "PinInputProps.value": "1マス1要素の配列。空マスは空文字列",
  "PinInputProps.onChange": "いずれかのマスが変化したときのコールバック",
  "PinInputProps.length": "マスの数",
  "PinInputProps.type": "受け付ける文字種: numeric または alphanumeric",
  "PinInputProps.mask": "入力文字をドットで表示",
  "PinInputProps.disabled": "全てのマスを無効化",
  "PinInputProps.label": "グループのアクセシブルラベル",
  "PinInputProps.itemLabel": "各マスのアクセシブルラベルを生成する関数",
  "PinInputProps.onComplete": "全マスが埋まったときに連結値で呼ばれる",
  "PinInputProps.class": "追加のCSSクラス",
  "PinInputProps.density": "コンポーネントの密度",

  // PopoverProps
  "PopoverProps.open": "ポップオーバーの表示状態",
  "PopoverProps.label": "パネルの読み上げラベル",
  "PopoverProps.onOpenChange": "表示状態変更時のコールバック",
  "PopoverProps.placement": "ポップオーバーの配置",
  "PopoverProps.triggerLabel": "トリガーボタンのアクセシブルな名前（トリガーがアイコンだけのときに必要）",
  "PopoverProps.triggerVariant":
    "トリガーをこの variant の Button と同じ見た目にする。これも triggerSize もなければ、見た目は付かない",
  "PopoverProps.triggerSize": "トリガーをこのサイズの Button と同じ見た目にする",
  "PopoverProps.children": "トリガーの内容。ボタンではなく素の内容を渡す（ボタンはコンポーネントが用意する）",
  "PopoverProps.content": "ポップオーバーの内容",
  "PopoverProps.class": "追加CSSクラス",
  "PopoverProps.density": "コンポーネントの密度",

  // ProgressProps
  "ProgressProps.value": "進捗率 (0-100)",
  "ProgressProps.segments": "複数セグメント表示。指定時は value と variant を無視",
  "ProgressProps.variant": "カラーバリアント",
  "ProgressProps.size": "バーの高さ",
  "ProgressProps.aria-label": "アクセシビリティラベル",
  "ProgressProps.class": "追加CSSクラス",
  "ProgressProps.density": "コンポーネントの密度",

  // RadioButtonProps
  "RadioButtonProps.value": "選択肢の値",
  "RadioButtonProps.label": "ラベルテキスト",
  "RadioButtonProps.disabled": "この選択肢を無効化",
  "RadioButtonProps.children": "カスタムラベル内容",
  "RadioButtonProps.class": "追加CSSクラス",
  "RadioButtonProps.density": "コンポーネントの密度",

  // RadioGroupProps
  "RadioGroupProps.value": "現在選択中の値",
  "RadioGroupProps.onChange": "選択変更時のコールバック",
  "RadioGroupProps.name": "フォームフィールド名",
  "RadioGroupProps.label": "グループラベル",
  "RadioGroupProps.error": "エラーメッセージ",
  "RadioGroupProps.hint": "ヒントテキスト",
  "RadioGroupProps.children": "RadioButton要素",
  "RadioGroupProps.class": "追加CSSクラス",
  "RadioGroupProps.density": "コンポーネントの密度",

  // RatingProps
  "RatingProps.value": "現在の評価。0 は未評価",
  "RatingProps.onChange": "評価が選択されたときのコールバック",
  "RatingProps.max": "項目数",
  "RatingProps.readOnly": "操作不可の静的な表示にする",
  "RatingProps.disabled": "操作を無効化",
  "RatingProps.size": "項目のサイズ",
  "RatingProps.label": "グループのアクセシブルラベル。読み取り専用では値の前に付く",
  "RatingProps.itemLabel": "各項目のアクセシブルラベルを生成する関数",
  "RatingProps.class": "追加のCSSクラス",
  "RatingProps.density": "コンポーネントの密度",

  // SearchFieldProps
  "SearchFieldProps.value": "現在の検索文字列",
  "SearchFieldProps.onInput": "入力のたびに呼ばれるコールバック",
  "SearchFieldProps.onSearch": "Enter が押されたときのコールバック",
  "SearchFieldProps.onClear": "クリアボタンが押されたときのコールバック",
  "SearchFieldProps.clearLabel": "クリアボタンのアクセシブルラベル",
  "SearchFieldProps.label": "フィールドラベル",
  "SearchFieldProps.error": "エラーメッセージ",
  "SearchFieldProps.hint": "ヒントテキスト",

  // SegmentedControlProps
  "SegmentedControlProps.value": "現在選択されている値",
  "SegmentedControlProps.onChange": "選択が変更されたときのコールバック",
  "SegmentedControlProps.options": "選択可能なセグメントの配列",
  "SegmentedControlProps.size": "コントロールの高さ",
  "SegmentedControlProps.label": "何を選択しているかを説明するアクセシブルラベル",
  "SegmentedControlProps.fullWidth": "セグメントを利用可能な幅いっぱいに広げる",
  "SegmentedControlProps.class": "追加のCSSクラス",
  "SegmentedControlProps.density": "コンポーネントの密度",

  // SelectProps
  "SelectProps.value": "現在選択中の値",
  "SelectProps.onChange": "選択変更時のコールバック",
  "SelectProps.options": "選択可能なオプションの配列",
  "SelectInputProps.value": "現在選択されている値",
  "SelectInputProps.onChange": "選択が変更されたときのコールバック",
  "SelectInputProps.options": "選択可能なオプションの配列",
  "SelectInputProps.placeholder": "未選択時に表示されるプレースホルダー選択肢",
  "SelectInputProps.id": "要素の id。FormField の内側ではフィールドの id が使われる",
  "SelectInputProps.required": "必須項目として扱う",
  "TextFieldInputProps.value": "現在のテキスト値",
  "TextFieldInputProps.onInput": "入力のたびに呼ばれるコールバック",
  "TextFieldInputProps.type": "入力タイプ: text, email, password, url, tel, search, number, date",
  "TextAreaInputProps.value": "現在のテキスト値",
  "TextAreaInputProps.onInput": "入力のたびに呼ばれるコールバック",
  "SelectProps.placeholder": "プレースホルダーテキスト",
  "SelectProps.label": "フィールドラベル",
  "SelectProps.error": "エラーメッセージ",
  "SelectProps.hint": "ヒントテキスト",
  "SelectProps.required": "必須インジケーターを表示",
  "SelectProps.disabled": "操作を無効化",
  "SelectProps.size": "入力欄のサイズ",
  "SelectProps.class": "追加CSSクラス",
  "SelectProps.density": "コンポーネントの密度",

  // SkeletonProps
  "SkeletonProps.variant": "形状: text, circle, rect",
  "SkeletonProps.width": "カスタム幅",
  "SkeletonProps.height": "カスタム高さ",
  "SkeletonProps.class": "追加CSSクラス",
  "SkeletonProps.density": "コンポーネントの密度",

  // SpinnerProps
  "SpinnerProps.size": "スピナーのサイズ",
  "SpinnerProps.variant": "カラー: primary または neutral",
  "SpinnerProps.label": "ローディング中に読み上げられるアクセシブルラベル",
  "SpinnerProps.class": "追加CSSクラス",
  "SpinnerProps.density": "コンポーネントの密度",

  // SplitterProps
  "SplitterProps.first": "左または上のペインの内容",
  "SplitterProps.second": "右または下のペインの内容",
  "SplitterProps.orientation":
    "horizontal は左右、vertical は上下に並べる。vertical は高さの指定が必要（既定: horizontal）",
  "SplitterProps.size": "1 つ目のペインの割合 (%)",
  "SplitterProps.defaultSize": "size を渡さないときの、1 つ目のペインの最初の割合（既定: 50）",
  "SplitterProps.onChange": "1 つ目のペインの割合が変わったときのコールバック。ドラッグ中にも呼ばれる",
  "SplitterProps.min": "1 つ目のペインの最小の割合 (%)（既定: 10）",
  "SplitterProps.max": "1 つ目のペインの最大の割合 (%)（既定: 90）",
  "SplitterProps.step": "矢印キー 1 回で動く量 (%)（既定: 5）",
  "SplitterProps.label": "境目のアクセシブルラベル",
  "SplitterProps.class": "追加CSSクラス",
  "SplitterProps.density": "コンポーネントの密度",

  // StackProps
  "StackProps.gap": "間隔レベル (1-6)",
  "StackProps.align": "交差軸の配置",
  "StackProps.justify": "主軸の配置",
  "StackProps.children": "子要素",
  "StackProps.class": "追加CSSクラス",
  "StackProps.density": "コンポーネントの密度",

  // SliderInputProps
  "SliderInputProps.value": "現在の値",
  "SliderInputProps.onInput": "つまみを動かしたときのコールバック",
  "SliderInputProps.min": "最小値",
  "SliderInputProps.max": "最大値",
  "SliderInputProps.step": "値の刻み幅",
  "SliderInputProps.showValue": "トラックの横に現在値を表示",
  "SliderInputProps.formatValue": "表示と aria-valuetext 用に値を整形する関数",

  // SliderProps
  "SliderProps.label": "フィールドラベル",
  "SliderProps.error": "エラーメッセージ",
  "SliderProps.hint": "ヒントテキスト",

  // StatProps
  "StatProps.label": "指標の名称",
  "StatProps.value": "指標の値",
  "StatProps.hint": "値の下に表示する補足テキスト",
  "StatProps.delta": '増減インジケーター (例: "+12.5%")',
  "StatProps.deltaTone": "増減インジケーターの色",
  "StatProps.icon": "指標の横に表示する装飾アイコン",
  "StatProps.class": "追加のCSSクラス",
  "StatProps.density": "コンポーネントの密度",

  // StepsProps
  "StepsProps.steps": "{ label, description } の配列",
  "StepsProps.current": "アクティブなステップの0始まりインデックス",
  "StepsProps.orientation": "ステップを水平・垂直どちらに並べるか",
  "StepsProps.label": "ステップ一覧のアクセシブルラベル",
  "StepsProps.completedLabel": "完了済みステップに読み上げられるテキスト",
  "StepsProps.class": "追加のCSSクラス",
  "StepsProps.density": "コンポーネントの密度",

  // SwitchProps
  "SwitchProps.checked": "スイッチのON状態",
  "SwitchProps.onChange": "トグル時のコールバック",
  "SwitchProps.disabled": "操作を無効化",
  "SwitchProps.size": "スイッチのサイズ",
  "SwitchProps.label": "ラベル文字列。これも children も無いとスイッチに読み上げ名が付かない",
  "SwitchProps.error": "エラーメッセージ",
  "SwitchProps.hint": "ヒントテキスト",
  "SwitchProps.children": "カスタムラベル内容",
  "SwitchProps.class": "追加CSSクラス",
  "SwitchProps.density": "コンポーネントの密度",

  // TableProps
  "TableProps.columns": "カラム定義",
  "TableProps.data": "行データの配列",
  "TableProps.sortKey": "現在のソートカラムキー",
  "TableProps.sortDirection": "ソート方向: asc または desc",
  "TableProps.onSort": "ソート変更時のコールバック",
  "TableProps.selectable": "行選択を有効化",
  "TableProps.selectedKeys": "選択中の行キーのSet",
  "TableProps.onSelect": "選択変更時のコールバック",
  "TableProps.rowKey": "行キーを導出する関数",
  "TableProps.selectAllLabel": "全選択チェックボックスのアクセシブルラベル",
  "TableProps.selectRowLabel": "行チェックボックスのアクセシブルラベルを生成する関数",
  "TableProps.class": "追加CSSクラス",
  "TableProps.density": "コンポーネントの密度",

  // DataTableProps
  "DataTableProps.columns": "カラム定義。compare でカラムの並び順を決める",
  "DataTableProps.rows": "行データの配列",
  "DataTableProps.rowKey": "行の一意なキーを返す関数",
  "DataTableProps.sort": "ソートするカラムと方向。null でソートなし",
  "DataTableProps.onSortChange": "ヘッダーのクリックでソートが変わった時のコールバック",
  "DataTableProps.selectable": "行選択用のチェックボックス列を加える",
  "DataTableProps.selected": "選択中の行キーのSet",
  "DataTableProps.onSelectionChange": "選択変更時のコールバック",
  "DataTableProps.loading": "仮の行を表示し、読み込み中にする",
  "DataTableProps.empty": "行がない時に表示する内容",
  "DataTableProps.maxHeight": "最大の高さ。本体がスクロールしてもヘッダーは固定",
  "DataTableProps.selectAllLabel": "全選択チェックボックスのアクセシブルラベル",
  "DataTableProps.selectRowLabel": "行チェックボックスのアクセシブルラベルを生成する関数",
  "DataTableProps.class": "追加CSSクラス",
  "DataTableProps.density": "コンポーネントの密度",

  // TabListProps
  "TabListProps.class": "追加CSSクラス",
  "TabListProps.children": "Tab要素",

  // TabPanelProps
  "TabPanelProps.value": "パネル識別子 (Tabのvalueと対応)",
  "TabPanelProps.class": "追加CSSクラス",
  "TabPanelProps.children": "パネルの内容",

  // TabProps
  "TabProps.value": "タブ識別子",
  "TabProps.disabled": "このタブを無効化",
  "TabProps.class": "追加CSSクラス",
  "TabProps.children": "タブラベル",

  // TabsProps
  "TabsProps.value": "現在アクティブなタブの値",
  "TabsProps.onChange": "アクティブタブ変更時のコールバック",
  "TabsProps.children": "TabListとTabPanel要素",
  "TabsProps.class": "追加CSSクラス",
  "TabsProps.density": "コンポーネントの密度",

  // TagProps
  "TagProps.variant": "カラーバリアント",
  "TagProps.fill": "塗りスタイル: subtle または solid",
  "TagProps.size": "タグのサイズ",
  "TagProps.onRemove": "削除ボタンクリック時のコールバック",
  "TagProps.removeLabel": "削除ボタンのアクセシブルラベル",
  "TagProps.children": "タグラベル",
  "TagProps.class": "追加CSSクラス",
  "TagProps.density": "コンポーネントの密度",

  // TextProps
  "TextProps.as": "出力する要素",
  "TextProps.size": "フォントサイズ",
  "TextProps.weight": "フォントの太さ",
  "TextProps.tone": "カラーロール",
  "TextProps.align": "テキストの揃え",
  "TextProps.truncate": "1行に収め、あふれた分を省略記号にする",
  "TextProps.children": "テキスト内容",
  "TextProps.class": "追加のCSSクラス",
  "TextProps.density": "コンポーネントの密度",

  // TextAreaProps
  "TextAreaProps.value": "現在のテキスト値",
  "TextAreaProps.onInput": "テキスト変更時のコールバック",
  "TextAreaProps.placeholder": "プレースホルダーテキスト",
  "TextAreaProps.rows": "表示行数",
  "TextAreaProps.label": "フィールドラベル",
  "TextAreaProps.error": "エラーメッセージ",
  "TextAreaProps.hint": "ヒントテキスト",
  "TextAreaProps.required": "必須インジケーターを表示",
  "TextAreaProps.disabled": "操作を無効化",
  "TextAreaProps.size": "入力欄のサイズ",
  "TextAreaProps.class": "追加CSSクラス",
  "TextAreaProps.density": "コンポーネントの密度",

  // TextFieldProps
  "TextFieldProps.value": "現在のテキスト値",
  "TextFieldProps.onInput": "テキスト変更時のコールバック",
  "TextFieldProps.placeholder": "プレースホルダーテキスト",
  "TextFieldProps.type": "入力タイプ: text, email, password, url, tel, search, number, date",
  "TextFieldProps.label": "フィールドラベル",
  "TextFieldProps.error": "エラーメッセージ",
  "TextFieldProps.hint": "ヒントテキスト",
  "TextFieldProps.required": "必須インジケーターを表示",
  "TextFieldProps.disabled": "操作を無効化",
  "TextFieldProps.size": "入力欄のサイズ",
  "TextFieldProps.class": "追加CSSクラス",
  "TextFieldProps.density": "コンポーネントの密度",

  // ToastContainerProps
  "ToastContainerProps.position": "トーストの表示位置",
  "ToastContainerProps.dismissLabel": "各トーストの閉じるボタンのアクセシブルラベル",
  "ToastContainerProps.class": "コンテナに追加する CSS クラス",

  // TimePickerControlProps
  "TimePickerControlProps.value": "選択中の時刻 (24時間制の HH:MM)",
  "TimePickerControlProps.onChange": "時刻が選択されたときのコールバック",
  "TimePickerControlProps.step": "候補として並べる時刻の刻み（分）",
  "TimePickerControlProps.min": "候補の最も早い時刻（含む）",
  "TimePickerControlProps.max": "候補の最も遅い時刻（含む）",
  "TimePickerControlProps.placeholder": "未選択時に表示するテキスト",
  "TimePickerControlProps.required": "入力を必須にする",
  "TimePickerControlProps.id": "トリガーの id。FormField のラベルはこれを指す",
  "TimePickerControlProps.name":
    "フォーム送信時の name。値は視覚的に隠したテキスト入力で送られ、required の検証対象になる",
  "TimePickerControlProps.format": "表示用に時刻を整形する関数",
  "TimePickerControlProps.listLabel": "時刻候補リストのアクセシブルラベル",

  // TimePickerProps
  "TimePickerProps.label": "フィールドラベル",
  "TimePickerProps.error": "エラーメッセージ",
  "TimePickerProps.hint": "ヒントテキスト",

  // TimelineProps
  "TimelineProps.items": "タイムライン項目の配列",
  "TimelineProps.class": "追加のCSSクラス",
  "TimelineProps.density": "コンポーネントの密度",

  // TreeProps
  "TreeProps.nodes": "ツリーのルートノード",
  "TreeProps.expanded": "展開中のブランチの id",
  "TreeProps.onExpandedChange": "ブランチの開閉時のコールバック",
  "TreeProps.selected": "選択中のノードの id",
  "TreeProps.onSelect": "ノードが選択されたときのコールバック",
  "TreeProps.label": "ツリーのアクセシブルラベル",
  "TreeProps.class": "追加のCSSクラス",
  "TreeProps.density": "コンポーネントの密度",

  // TooltipProps
  "TooltipProps.content": "ツールチップのテキスト",
  "TooltipProps.placement": "ツールチップの配置",
  "TooltipProps.class": "追加CSSクラス",
  "TooltipProps.children": "トリガー要素",

  // VisuallyHiddenProps
  "VisuallyHiddenProps.children": "スクリーンリーダーのみに表示される内容",

  // ===== Navigation =====
  "nav.gettingStarted": "はじめに",
  "nav.components": "コンポーネント",
  "nav.samples": "サンプル",
  "nav.primary": "メイン",
  "nav.changelog": "変更履歴",
  "changelog.streamLabel": "リリースの種類",
  "changelog.components": "コンポーネント",
  "changelog.cli": "CLI",
  "changelog.lead":
    "コンポーネントと CLI は別々にリリースされます。コンポーネントは GitHub リリース、CLI は npm です。",
  "nav.browseComponents": "コンポーネント一覧",

  // ===== Top Page =====
  "top.heroSub": "SolidJS向けのコピー&ペースト型UIコンポーネントツールキット",
  "top.showcaseAltDark": "ダークテーマで表示したsoluidコンポーネント一覧",
  "top.showcaseAltLight": "ライトテーマで表示したsoluidコンポーネント一覧",
  "top.featureCopyOwn": "コピー&所有",
  "top.featureCopyOwnDesc":
    "コンポーネントはプロジェクトにコピーされます。ランタイム依存なし — コードはあなたのものです。",
  "top.featureAccessible": "アクセシブル",
  "top.featureAccessibleDesc": "ARIA属性、フォーカストラップ、キーボード操作を標準搭載。",
  "top.featureThemeable": "テーマ対応",
  "top.featureThemeableDesc": "CSSカスタムプロパティによるライト/ダークテーマと密度バリアント。",
  "top.componentsHeading": "コンポーネント",
  "action.close": "閉じる",
  "density.label": "表示の余白",
  "density.normal": "標準",
  "density.dense": "コンパクト",

  // ===== Sample apps =====
  "samples.heading": "サンプルアプリ",
  "samples.lead":
    "断片ではなく、コンポーネントを組み合わせた画面まるごと。それぞれ通しで読める実際のアプリケーションです。",
  "samples.source": "ソースを見る",
  "samples.newTab": "新しいタブで開く",
  "sample.dashboard": "ダッシュボード",
  "sample.dashboardDesc": "指標・グラフ・アクティビティのタイムラインと、並べ替え可能な注文テーブル。",
  "sample.settings": "設定",
  "sample.settingsDesc": "長い設定フォーム。入力欄、スライダー、ファイルアップロード、ワンタイムコード。",
  "sample.mail": "メール",
  "sample.mailDesc": "フォルダツリー、右クリック操作つきの検索可能な一覧、本文ペイン。",
  "sample.shop": "ショップ",
  "sample.shopDesc": "絞り込み付き商品グリッド、評価、カートのドロワー、注文フロー。",

  // ===== Category labels =====
  "cat.layout": "レイアウト",
  "cat.general": "汎用",
  "cat.form": "フォーム",
  "cat.data": "データ表示",
  "cat.feedback": "フィードバック",
  "cat.navigation": "ナビゲーション",

  // ===== Component descriptions (card heading) =====
  "desc.Stack": "要素を均等な間隔で積み重ねる垂直/水平フレックスコンテナ。",
  "desc.Grid": "固定カラム数または自動折り返しのレスポンシブカラムを持つ CSS グリッド。",
  "desc.Container": "最大幅を制限して中央寄せするページラッパー。",
  "desc.AppShell": "上部のバーとサイドバーを持つページの枠。スマホの幅ではサイドバーがページに重なって開く。",
  "desc.AspectRatio": "コンテンツに対して縦横比を固定する箱。",
  "desc.ButtonGroup": "隣接するボタンを1つの視覚的なまとまりに結合。",
  "desc.Heading": "見出しレベルと見た目のサイズを独立して指定できる h1〜h6。",
  "desc.Text": "サイズ・太さ・トーン・揃え・省略に対応した本文テキスト。",
  "desc.Link": "外部リンクの処理と読み上げに対応したスタイル付きアンカー。",
  "desc.Kbd": "キートップ風に表示するキーボードキー。",
  "desc.AvatarGroup": "重ねて並べ、超過分を +N チップにまとめるアバター群。",
  "desc.SegmentedControl": "矢印キー操作に対応した少数選択肢からの排他選択。",
  "desc.Stat": "ラベル・値・増減インジケーターを持つ指標表示。",
  "desc.Collapsible": "開閉状態を呼び出し側が持つ制御された開閉セクション。",
  "desc.SearchField": "検索アイコンとクリアボタン付きのテキスト入力。",
  "desc.Combobox": "リストボックスのポップアップを持つ絞り込み可能な単一選択。",
  "desc.MultiSelect": "選んだ値を削除できるチップで表示する、絞り込み可能な複数選択。",
  "desc.Slider": "書式指定可能な値表示を持つレンジ入力。",
  "desc.Rating": "操作可能・読み取り専用の両方に対応した星評価。",
  "desc.PinInput": "貼り付けと矢印キー操作に対応したワンタイムコード入力。",
  "desc.FileUpload": "選択済みファイル一覧付きのドロップゾーンとファイル選択。",
  "desc.Timeline": "ステータス色付きの時系列イベント一覧。",
  "desc.Tree": "キーボード操作に完全対応した階層リスト。",
  "desc.Steps": "複数ステップのフローの進捗インジケーター。",
  "desc.ContextMenu": "ポインタ位置に表示される右クリックメニュー。",
  "desc.Calendar": "キーボード操作に完全対応した月グリッド。",
  "desc.DatePicker": "カレンダーのポップオーバーを持つ日付フィールド。",
  "desc.DateRangePicker": "カレンダーのポップオーバーで開始日と終了日を選ぶフィールド。",
  "desc.TimePicker": "一定刻みの時刻リストを持つ時刻フィールド。",
  "desc.ColorPicker": "HEX入力とネイティブピッカーを備えた色見本パレット。",
  "desc.CommandPalette": "モーダル上で検索できるコマンド一覧。",
  "desc.Carousel": "矢印とドット付きのスクロールスナップ式スライド。",
  "desc.Divider": "コンテンツ間の視覚的な区切り線。",
  "desc.Spacer": "フレックスコンテナ内の余白を埋める伸縮スペース。",
  "desc.Splitter": "境目のドラッグか矢印キーで大きさを変えられる 2 つのペイン。",
  "desc.Button": "バリアント、サイズ、ローディング、無効状態を持つクリック可能なボタン。",
  "desc.IconButton": "アクセシブルラベル付きのアイコンのみのコンパクトなボタン。",
  "desc.Badge": "ステータスやカテゴリ表示用の小さなカラーラベル。",
  "desc.Tag": "分類やフィルタリング用の削除可能なラベル。",
  "desc.Avatar": "イニシャルまたは画像を表示する円形のユーザー表現。",
  "desc.Tooltip": "ホバー時に表示される配置可能なポップアップヒント。",
  "desc.VisuallyHidden": "視覚的には隠しつつスクリーンリーダーには読み上げさせるテキスト。",
  "desc.FormField": "任意のコントロールに id と ARIA を紐付けるラベル・ヒント・エラーのラッパー。",
  "desc.TextField": "ラベル、ヒント、バリデーション付きの1行テキスト入力。",
  "desc.TextArea": "ラベルとヒント付きの複数行テキスト入力。",
  "desc.NumberInput": "増減ボタンと最小/最大値を持つ数値入力。",
  "desc.Select": "オプションリストから選択するドロップダウン。",
  "desc.Checkbox": "不確定状態をサポートするブール値トグルコントロール。",
  "desc.CheckboxGroup": "配列値を共有するチェックボックスのグループ。",
  "desc.RadioGroup": "ラジオオプションからの排他的な選択。",
  "desc.Switch": "ON/OFF状態のトグルスイッチ。",
  "desc.Table": "ソート可能なカラム、カスタムレンダラー、行選択を持つデータグリッド。",
  "desc.DataTable": "行のソートと選択を自分で行うテーブル。固定ヘッダー、読み込み中と空の表示付き。",
  "desc.Card": "ヘッダー、ボディ、フッタースロットを持つボーダー付きコンテナ。",
  "desc.DescriptionList": "定義リストレイアウトのキー・バリュー表示。",
  "desc.Skeleton": "ローディング状態用のプレースホルダーアニメーション (text, circle, rect)。",
  "desc.EmptyState": "データがない時に表示されるメッセージ（アクション付き可）。",
  "desc.Chat": "新しい文章に合わせて動くメッセージ一覧、吹き出し、Enter で送信する入力欄。",
  "desc.Accordion": "開閉・無効状態を持つ折りたたみコンテンツセクション。",
  "desc.Alert": "バリアントと閉じるボタン付きのコンテキストフィードバックメッセージ。",
  "desc.Progress": "バリアントカラーによる完了率の視覚的インジケーター。",
  "desc.Spinner": "複数サイズのアニメーションローディングインジケーター。",
  "desc.Dialog": "ヘッダー、ボディ、フッター付きのモーダルオーバーレイ。",
  "desc.ConfirmDialog": "useConfirm()フックの await confirm() で呼び出す確認ダイアログ。",
  "desc.Drawer": "画面端からスライドインするパネル（方向とサイズ設定可能）。",
  "desc.Toast": "useToast()フックで管理する一時通知ポップアップ。",
  "desc.Tabs": "切り替え可能なタブパネルによるコンテンツ整理。",
  "desc.Breadcrumb": "現在位置を示す階層的なナビゲーションパス。",
  "desc.Pagination": "ページ番号表示オプション付きのページナビゲーション。",
  "desc.Popover": "子要素のクリックで表示されるフローティングコンテンツパネル。",
  "desc.Menu": "項目とセパレーター付きのドロップダウンアクションリスト。",

  // ===== API sub-descriptions (from api-data.json) =====
  "apiDesc.AccordionItemProps": "",
  "apiDesc.AccordionProps": "折りたたみコンテンツセクション",
  "apiDesc.AlertProps": "インライン通知",
  "apiDesc.AvatarProps": "画像とイニシャルフォールバック付きアバター",
  "apiDesc.BadgeProps": "ステータスラベル",
  "apiDesc.BreadcrumbItemProps": "",
  "apiDesc.BreadcrumbProps": "パンくずナビゲーション",
  "apiDesc.ButtonProps": "primary / neutral / danger バリアントとアイコン、ローディング付きボタン",
  "apiDesc.CardBodyProps": "",
  "apiDesc.CardFooterProps": "",
  "apiDesc.CardHeaderProps": "",
  "apiDesc.CardProps": "ヘッダー/ボディ/フッター付きカード",
  "apiDesc.ChatInputProps": "送信と停止のボタンを持つ、行数に合わせて広がる入力欄",
  "apiDesc.ChatMessageProps": "1 件のメッセージ",
  "apiDesc.ChatMessagesProps": "最新のメッセージに合わせて動く一覧",
  "apiDesc.CheckboxGroupProps": "共有ステートのチェックボックスグループ",
  "apiDesc.CheckboxProps": "不確定状態対応チェックボックス",
  "apiDesc.DescriptionListProps": "キー・バリュー表示",
  "apiDesc.DialogBodyProps": "",
  "apiDesc.DialogFooterProps": "",
  "apiDesc.DialogHeaderProps": "",
  "apiDesc.DialogProps": "フォーカストラップ付きモーダルダイアログ",
  "apiDesc.DividerProps": "水平/垂直セパレーター",
  "apiDesc.DrawerBodyProps": "",
  "apiDesc.DrawerFooterProps": "",
  "apiDesc.DrawerHeaderProps": "",
  "apiDesc.DrawerProps": "フォーカストラップ付きサイドパネル",
  "apiDesc.EmptyStateProps": "アクション付き空データ表示",
  "apiDesc.FormFieldProps": "フォーム入力用のラベル+エラー/ヒントラッパー",
  "apiDesc.HStackProps": "ギャップ付き水平フレックスレイアウト",
  "apiDesc.IconButtonProps": "aria-label付きアイコンボタン",
  "apiDesc.MenuItemProps": "",
  "apiDesc.MenuProps": "キーボード操作対応ドロップダウンメニュー",
  "apiDesc.MenuSeparatorProps": "",
  "apiDesc.NumberInputProps": "ステッパーボタン付き数値入力",
  "apiDesc.PaginationProps": "ページナビゲーション",
  "apiDesc.PopoverProps": "トリガーとパネル付きフローティング要素",
  "apiDesc.ProgressProps": "プログレスバー",
  "apiDesc.RadioButtonProps": "",
  "apiDesc.RadioGroupProps": "ラジオボタングループ",
  "apiDesc.SelectProps": "ネイティブセレクトドロップダウン",
  "apiDesc.SkeletonProps": "ローディングプレースホルダー",
  "apiDesc.SpinnerProps": "ローディングスピナー",
  "apiDesc.StackProps": "ギャップ付き垂直フレックスレイアウト",
  "apiDesc.SwitchProps": "トグルスイッチ",
  "apiDesc.TableProps": "ソートと行選択対応データテーブル",
  "apiDesc.DataTableProps": "ソート、選択、読み込み中、空の表示を持つ行データのテーブル",
  "apiDesc.TabListProps": "",
  "apiDesc.TabPanelProps": "",
  "apiDesc.TabProps": "",
  "apiDesc.TabsProps": "タブナビゲーション",
  "apiDesc.TagProps": "フィルター用の削除可能ラベル",
  "apiDesc.TextAreaProps": "複数行テキスト入力",
  "apiDesc.TextFieldProps": "ラベル/エラー/ヒント付きテキスト入力",
  "apiDesc.ToastContainerProps": "",
  "apiDesc.TooltipProps": "ツールチップ",
  "apiDesc.VisuallyHiddenProps": "スクリーンリーダー専用コンテンツ",

  // ===== Components Page UI =====
  "api.forwarded": "標準のHTML属性は下層の要素へそのまま渡されます。",
  "api.values": "指定可能な値",
  "api.default": "省略時:",
  "ui.search": "検索...",
  "ui.searchComponents": "コンポーネントを検索",
  "ui.language": "言語",
  "ui.skipToContent": "本文へスキップ",
  "ui.tabDemo": "デモ",
  "ui.tabCode": "コード",
  "ui.tabApi": "API",
  "ui.noDemo": "デモはありません。",
  "ui.noCode": "コード例はありません。",
  "ui.noApi": "APIデータはありません。",
  "ui.noResults": "該当するコンポーネントはありません。",
  "ui.copy": "コピー",
  "ui.copied": "コピーしました",
  "ui.themeToDark": "ダークモードに切り替え",
  "ui.themeToLight": "ライトモードに切り替え",

  // ===== Getting Started Page =====
  "gs.title": "はじめに",
  "gs.step1.title": "1. 初期化",
  "gs.step1.p1": "SolidJSプロジェクトで初期化コマンドを実行して設定ファイルを作成します:",
  "gs.step1.p2": "対話形式で {code} が作成されます。",
  "gs.step2.title": "2. 設定の編集",
  "gs.step2.p1": "{code} を開いてパスとコンポーネントを調整します:",
  "gs.step2.componentsVersion": "インストールするコンポーネントのリリース。init が書き込み、update が更新する",
  "gs.step2.componentDir": "コンポーネントファイルのコピー先ディレクトリ",
  "gs.step2.cssPath": "結合CSSファイルの出力パス",
  "gs.step2.components": "インストールするコンポーネントのリスト",
  "gs.step2.p2": "CLIでコンポーネントの追加・削除もできます:",
  "gs.step3.title": "3. インストール",
  "gs.step3.p1": "コンポーネントのソースファイルをダウンロードしCSSを生成します:",
  "gs.step3.p2": "コンポーネントはプロジェクトディレクトリにコピーされます。すべてのCSSは {code} に結合されます。",
  "gs.step4.title": "4. CSSのインポート",
  "gs.step4.p1": "アプリのエントリーポイントにCSSインポートを追加します:",
  "gs.step5.title": "5. コンポーネントを使う",
  "gs.step5.p1": "直接インポートして使用 — コードはあなたのものです:",
  "gs.theme.title": "テーマ設定",
  "gs.theme.p1": "data属性でライト/ダークテーマと密度バリアントを切り替えます:",
  "gs.theme.colorsIntro":
    "ブランドカラーは soluid.config.json で設定します。colors を追加すると primary / neutral / danger / success / warning / info を上書きでき、install が生成CSSに書き出します:",
  "gs.theme.colorsNote":
    "指定するのはベース色だけです。hover / active / subtle / border は color-mix() で自動計算され、ライト・ダーク両テーマに追従します。",
  "gs.other.title": "その他のコマンド",
};
