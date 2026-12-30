-- Review cards keep any language's articles, not only der, die and das. Existing cards don't change.
-- Depends on: review_items.sql.
alter table public.review_items drop constraint review_items_article_check;
alter table public.review_items add constraint review_items_article_check
  check (char_length(article) between 1 and 8);
