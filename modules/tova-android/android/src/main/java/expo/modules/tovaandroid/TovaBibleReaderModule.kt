package expo.modules.tovaandroid

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.text.SpannableStringBuilder
import android.text.Spanned
import android.text.style.BackgroundColorSpan
import android.text.style.ForegroundColorSpan
import android.text.style.RelativeSizeSpan
import android.view.ActionMode
import android.view.Menu
import android.view.MenuItem
import android.widget.FrameLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.core.view.doOnPreDraw
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import kotlin.math.roundToInt

class TovaBibleReaderModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TovaBibleReader")
    Constant("supportsUnnumberedParagraphs") { true }

    View(TovaBibleTextView::class) {
      Events("onSaveSelection", "onContentHeight", "onReachEnd")
      Prop("verses") { view: TovaBibleTextView, verses: List<ReaderVerse> -> view.verses = verses }
      Prop("focusVerse") { view: TovaBibleTextView, verse: Int -> view.focusVerse = verse }
      Prop("focusThrough") { view: TovaBibleTextView, verse: Int -> view.focusThrough = verse }
      Prop("saveLabel") { view: TovaBibleTextView, label: String -> view.saveLabel = label }
      Prop("textSize") { view: TovaBibleTextView, size: Float -> view.setReadingTextSize(size) }
      Prop("showVerseNumbers") { view: TovaBibleTextView, show: Boolean -> view.showVerseNumbers = show }
      OnViewDidUpdateProps { view: TovaBibleTextView -> view.updateText() }
    }
  }
}

internal data class ReaderVerse(
  @Field val number: Int = 0,
  @Field val text: String = "",
) : Record

internal class TovaBibleTextView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  override val shouldUseAndroidLayout = true
  var verses: List<ReaderVerse> = emptyList()
  var focusVerse = 0
  var focusThrough = 0
  var saveLabel = "Save"
  var showVerseNumbers = true
  private val onSaveSelection by EventDispatcher()
  private val onContentHeight by EventDispatcher()
  private val onReachEnd by EventDispatcher()
  private var reachedEnd = false

  private data class TextRange(val number: Int, val start: Int, val end: Int)
  private var ranges = emptyList<TextRange>()
  private var renderedVerses = emptyList<ReaderVerse>()
  private var renderedFocus = 0
  private var renderedFocusThrough = 0
  private var renderedVerseNumbers = true
  private val scrollView = ScrollView(context)
  private val readingView = TextView(context).apply {
    textSize = 20f
    typeface = Typeface.create("serif", Typeface.NORMAL)
    setTextColor(Color.rgb(59, 46, 34))
    highlightColor = Color.rgb(211, 223, 187)
    setTextIsSelectable(true)
    setLineSpacing(dp(4).toFloat(), 1.1f)
    setPadding(dp(18), dp(12), dp(18), dp(24))
    customSelectionActionModeCallback = object : ActionMode.Callback {
      override fun onCreateActionMode(mode: ActionMode, menu: Menu) = saveLabel.isNotEmpty()

      override fun onPrepareActionMode(mode: ActionMode, menu: Menu): Boolean {
        if (menu.findItem(SAVE_SELECTION) != null) return false
        menu.add(Menu.NONE, SAVE_SELECTION, Menu.NONE, saveLabel)
          .setShowAsAction(MenuItem.SHOW_AS_ACTION_ALWAYS)
        return true
      }

      override fun onActionItemClicked(mode: ActionMode, item: MenuItem): Boolean {
        if (item.itemId != SAVE_SELECTION) return false
        saveSelection()
        mode.finish()
        return true
      }

      override fun onDestroyActionMode(mode: ActionMode) = Unit
    }
  }

  init {
    scrollView.addView(readingView, FrameLayout.LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT))
    // Short passages size their card to the text, so report the full text height after each layout.
    readingView.addOnLayoutChangeListener { _, _, top, _, bottom, _, oldTop, _, oldBottom ->
      if (bottom - top != oldBottom - oldTop) {
        onContentHeight(mapOf("height" to (bottom - top) / resources.displayMetrics.density))
      }
    }
    scrollView.setOnScrollChangeListener { _, _, _, _, _ -> checkReachedEnd() }
    addView(scrollView, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
  }

  fun setReadingTextSize(size: Float) {
    if (size > 0f) readingView.textSize = size
  }

  fun updateText() {
    if (renderedVerses == verses && renderedFocus == focusVerse &&
      renderedFocusThrough == focusThrough && renderedVerseNumbers == showVerseNumbers
    ) return
    renderedVerses = verses
    renderedFocus = focusVerse
    renderedFocusThrough = focusThrough
    renderedVerseNumbers = showVerseNumbers
    reachedEnd = false

    val text = SpannableStringBuilder()
    ranges = verses.map { verse ->
      if (text.isNotEmpty()) text.append("\n\n")
      if (showVerseNumbers) {
        val labelStart = text.length
        text.append(verse.number.toString())
        val labelEnd = text.length
        text.setSpan(RelativeSizeSpan(0.7f), labelStart, labelEnd, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        text.setSpan(ForegroundColorSpan(Color.rgb(119, 90, 57)), labelStart, labelEnd, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        text.append("  ")
      }
      val start = text.length
      text.append(verse.text)
      if (focusVerse > 0 && verse.number in focusVerse..focusThrough && start < text.length) {
        text.setSpan(BackgroundColorSpan(Color.rgb(243, 234, 212)), start, text.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
      }
      TextRange(verse.number, start, text.length)
    }

    val focusOffset = ranges.firstOrNull { it.number == focusVerse }?.start ?: 0
    readingView.setText(text, TextView.BufferType.SPANNABLE)
    scrollView.doOnPreDraw {
      val layout = readingView.layout ?: return@doOnPreDraw
      val offset = focusOffset.coerceAtMost(readingView.length())
      scrollView.scrollTo(0, layout.getLineTop(layout.getLineForOffset(offset)))
      // A text shorter than the screen is read as soon as it appears.
      checkReachedEnd()
    }
  }

  private fun checkReachedEnd() {
    if (reachedEnd || verses.isEmpty() || scrollView.canScrollVertically(1)) return
    reachedEnd = true
    onReachEnd(mapOf("reached" to true))
  }

  private fun saveSelection() {
    val start = minOf(readingView.selectionStart, readingView.selectionEnd)
    val end = maxOf(readingView.selectionStart, readingView.selectionEnd)
    if (start < 0 || start >= end) return

    val fragments = ranges.mapNotNull { range ->
      val from = maxOf(start, range.start)
      val to = minOf(end, range.end)
      if (from >= to) return@mapNotNull null
      val text = readingView.text.subSequence(from, to).toString().trim()
      if (text.isEmpty()) null else range.number to text
    }
    if (fragments.isEmpty()) return

    onSaveSelection(mapOf(
      "firstVerse" to fragments.first().first,
      "lastVerse" to fragments.last().first,
      "text" to fragments.joinToString(if (showVerseNumbers) "\n" else "\n\n") { it.second },
    ))
  }

  private fun dp(value: Int): Int = (value * resources.displayMetrics.density).roundToInt()

  private companion object {
    const val SAVE_SELECTION = 0x746f7661
  }
}
