from pathlib import Path
import re,sqlite3,unittest

class ResetAllDataTests(unittest.TestCase):
 def test_reset_clears_all_tables_preserves_schema_and_allows_fresh_use(self):
  source=Path('frontend/src/database/repository.js').read_text(encoding='utf-8')
  schema=re.search(r'const schema = `(.*?)`;',source,re.S).group(1)
  reset=re.search(r'resetAllData:.*?db.execAsync\(`(.*?)`\)',source,re.S).group(1)
  db=sqlite3.connect(':memory:');db.executescript(schema)
  db.execute("INSERT INTO user_profiles VALUES(1,'Demo',22,1,'')")
  db.execute("INSERT INTO budget_settings VALUES(1,300,'daily')")
  db.execute("INSERT INTO profile_measurements VALUES(1,158,54)")
  db.execute("INSERT INTO user_preferences VALUES(1,'filipino','[]',NULL,1)")
  db.execute("INSERT INTO user_allergies VALUES(1,'wheat')")
  db.execute("INSERT INTO saved_meal_plans(id,kind,total_cost,plan_json) VALUES(1,'daily',235,'{}')")
  db.execute("INSERT INTO meal_plan_items(plan_id,day_index,meal_id,meal_json) VALUES(1,0,'b01','{}')")
  db.execute("INSERT INTO grocery_checklist_items(plan_id,name,quantity,unit) VALUES(1,'rice',80,'g')")
  db.execute("INSERT INTO saved_meals(meal_id,meal_json) VALUES('b01','{}')")
  db.execute("INSERT INTO recommendation_history(kind,plan_json) VALUES('daily','{}')")
  db.execute("INSERT INTO profile_photo VALUES(1,'profile-1-test.jpg')")
  db.execute("INSERT INTO app_settings VALUES('reminders','{}')")
  tables=[row[0] for row in db.execute("SELECT name FROM sqlite_master WHERE type='table'")]
  db.commit()
  with db:
   for statement in reset.split(';'):
    if statement.strip():db.execute(statement)
  for table in tables:self.assertEqual(db.execute('SELECT COUNT(*) FROM '+table).fetchone()[0],0,table)
  self.assertEqual(list(db.execute('PRAGMA foreign_key_check')),[])
  db.execute("INSERT INTO user_profiles VALUES(1,'New Demo',NULL,1,'')")
  db.execute("INSERT INTO budget_settings VALUES(1,200,'daily')")
  self.assertEqual(db.execute('SELECT amount FROM budget_settings').fetchone()[0],200)
  db.close()

if __name__=='__main__':unittest.main()
